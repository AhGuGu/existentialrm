class PortfoliosController < ApplicationController
  before_action :authenticate_user!
  before_action :set_or_initialize_portfolio, only: [:index, :create, :update]

  def index
    # The @portfolio instance variable is set in the set_or_initialize_portfolio method
  end

  def create
    if @portfolio.update(portfolio_params)
      redirect_to portfolios_path, notice: 'Portfolio was successfully updated.'
    else
      render :index
    end
  end

  def update
    create
  end

  private

  def set_or_initialize_portfolio
    @portfolio = current_user.portfolio || current_user.build_portfolio
  end

  def portfolio_params
    params.require(:portfolio).permit(:savings, :income, :expenses, :number_of_years, :inflation)
  end
end
