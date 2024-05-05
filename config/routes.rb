Rails.application.routes.draw do
  devise_for :users
  resources :blogs
  resources :portfolios, only: [:index, :new, :create, :edit, :update] do
    resources :insurances
    resources :structured_notes
    resources :bonds
    resources :unit_trusts
  end
  
 
  root 'portfolios#index'

end
