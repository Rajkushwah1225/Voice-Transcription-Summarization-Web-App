// app/javascript/controllers/voice_controller.js
import { Controller } from "@hotwired/stimulus"

// This controller uses the Web Speech API for live transcription in the browser.
// It then sends the final transcription to the backend to get/save the summary.
export default class extends Controller {
  static targets = ["live", "final", "summary"]

  connect() {
    // web speech API availability
    this.recognition = null
    this.isListening = false
    // Use window.SpeechRecognition or webkitSpeechRecognition for Chrome
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      this.liveTarget.textContent = "Web Speech API not supported in this browser. Use Chrome or Edge."
      return
    }

    this.recognition = new SpeechRecognition()
    this.recognition.lang = "en-US"        // change as needed
    this.recognition.interimResults = true // show live (interim) results
    this.recognition.continuous = true     // keep listening

    this.recognition.onresult = (event) => {
      let interim = ""
      let final = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          final += transcript + " "
        } else {
          interim += transcript
        }
      }
      this.liveTarget.textContent = final + interim
    }

    this.recognition.onerror = (event) => {
      console.error("Speech recognition error", event)
      this.liveTarget.textContent = "Error: " + event.error
    }

    this.recognition.onend = () => {
      // called when recognition stops (we won't auto-restart here)
      this.isListening = false
      document.getElementById("start-btn").disabled = false
      document.getElementById("stop-btn").disabled = true
    }
  }

  start() {
    if (!this.recognition) return
    try {
      this.recognition.start()
      this.isListening = true
      document.getElementById("start-btn").disabled = true
      document.getElementById("stop-btn").disabled = false
      this.liveTarget.textContent = ""
      this.finalTarget.textContent = ""
      this.summaryTarget.textContent = ""
    } catch (e) {
      console.error("recognition start error", e)
    }
  }

  stop() {
    if (!this.recognition) return
    // Stop recognition -> triggers onend
    this.recognition.stop()
    // grab the final text (liveTarget contains latest final + interim)
    const finalText = this.liveTarget.textContent.trim()
    this.finalTarget.textContent = finalText

    if (finalText.length === 0) {
      this.summaryTarget.textContent = "No transcription to summarize."
      return
    }

    // POST to backend to save and summarize
    fetch("/transcriptions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ content: finalText })
    })
      .then(response => {
        if (!response.ok) throw new Error("Network response was not ok")
        return response.json()
      })
      .then(data => {
        // data.summary should be present (because create action generates it synchronously)
        this.summaryTarget.innerHTML = `<h4>Summary</h4><div style="white-space: pre-wrap;">${data.summary}</div>`
      })
      .catch(err => {
        console.error(err)
        this.summaryTarget.textContent = "Error saving transcription or generating summary."
      })
  }
}
