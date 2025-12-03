class TranscriptionsController < ApplicationController

  def transcribe_page
    render file: Rails.root.join("public/transcribe.html")
  end

  def create
    transcription = Transcription.new(content: params[:content], status: 'pending')

    if transcription.save
      summary = Summarizer.generate(transcription.content)
      transcription.update(summary: summary, status: 'summarized')
      render json: transcription, status: :created
    else
      render json: { errors: transcription.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def show
    transcription = Transcription.find(params[:id])
    render json: transcription
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Not found' }, status: :not_found
  end

  def index
    render json: Transcription.all.order(created_at: :desc).limit(50)
  end

  def summary
    transcription = Transcription.find(params[:id])

    if transcription.summary.blank?
      summary = Summarizer.generate(transcription.content)
      transcription.update(summary: summary, status: 'summarized')
    end

    render json: { id: transcription.id, summary: transcription.summary, content: transcription.content }
  rescue ActiveRecord::RecordNotFound
    render json: { error: 'Not found' }, status: :not_found
  end

end
