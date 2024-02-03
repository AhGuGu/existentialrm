class PortfoliosController < ApplicationController
  before_action :authenticate_user!, :except => [:index]
  before_action :set_portfolio, only: [:show, :edit, :update]

  def index
    if user_signed_in?
      @portfolio = current_user.portfolio || current_user.build_portfolio
    else
      # Initialize a new portfolio with default values
      @portfolio = Portfolio.new(savings: 0, income: 0, expenses: 0, number_of_years: 1, inflation: 0)
    end
  end
  
  # GET /portfolio
  # This action shows the user's portfolio
  def show
    # 'set_portfolio' before_action will handle @portfolio setup
  end

  # GET /portfolio/new
  # This action is for the new portfolio form
  def new
    @portfolio = current_user.build_portfolio
  end

  # POST /portfolio
  # This action handles the creation of a new portfolio
  def create
    @portfolio = current_user.build_portfolio(portfolio_params)
  
    if @portfolio.save
      redirect_to root_path, notice: 'Portfolio was successfully created.'
    else
      render :index, status: :unprocessable_entity
    end
  end
  

  # GET /portfolio/edit
  # This action is for the edit portfolio form
  def edit
    # 'set_portfolio' before_action will handle @portfolio setup
  end

  # PATCH/PUT /portfolio
  # This action handles the update of the portfolio
  def update
    @portfolio = current_user.portfolio
  
    if @portfolio.update(portfolio_params)
      redirect_to root_path, notice: 'Portfolio was successfully updated.'
    else
      render :index, status: :unprocessable_entity
    end
  end

  private

  # Use this method to set the portfolio instance variable
  def set_portfolio
    @portfolio = current_user.portfolio
  end

  # Only allow a list of trusted parameters through
  def portfolio_params
    params.require(:portfolio).permit(:savings, :income, :expenses, :number_of_years, :inflation)
  end
end
