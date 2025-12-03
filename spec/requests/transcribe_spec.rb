require 'rails_helper'

RSpec.describe "Transcribes", type: :request do
  describe "GET /index" do
    it "returns http success" do
      get "/transcribe/index"
      expect(response).to have_http_status(:success)
    end
  end

end
