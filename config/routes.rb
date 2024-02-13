Rails.application.routes.draw do
  devise_for :users
  resources :blogs
  resources :portfolios, only: [:index, :new, :create, :edit, :update] do
    resources :insurances
    resources :structured_notes
  end
  
 
  root 'portfolios#index'

end
