Rails.application.routes.draw do
  devise_for :users
  resources :blogs
  resources :portfolios do
    resources :insurances
  end
  
 
  root 'portfolios#index'

end
