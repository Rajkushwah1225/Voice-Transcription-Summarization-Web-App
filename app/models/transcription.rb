class Transcription < ApplicationRecord
  validates :content, presence: true

  enum status: { pending: 0, summarized: 1, failed: 2 }
end
