Rails.application.routes.draw do
  root "transcriptions#index"

  resources :transcriptions, only: [:create, :index, :show]

  get "/summary/:id", to: "transcriptions#summary"

  get "/transcribe", to: "transcriptions#transcribe_page"
end
