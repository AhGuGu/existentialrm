class UnitTrustsController < ApplicationController
  before_action :authenticate_user! # Ensure user is logged in
  before_action :set_portfolio
  before_action :set_unit_trust, only: %i[ show edit update destroy ]

  # GET /unit_trusts or /unit_trusts.json
  def index
    @unit_trusts = @portfolio.unit_trusts
  end

  # GET /unit_trusts/1 or /unit_trusts/1.json
  def show
  end

  # GET /unit_trusts/new
  def new
    @unit_trust = @portfolio.unit_trusts.build
  end

  # GET /unit_trusts/1/edit
  def edit
  end

  # POST /unit_trusts or /unit_trusts.json
  def create
    @unit_trust = @portfolio.unit_trusts.build(unit_trust_params)

    if @unit_trust.save
      redirect_to [@portfolio, @unit_trust], notice: 'Insurance was successfully created.'
    else
      render :new
    end
  end

  # PATCH/PUT /unit_trusts/1 or /unit_trusts/1.json
  def update
    if @unit_trust.update(unit_trust_params)
      redirect_to [@portfolio, @unit_trust], notice: 'Insurance was successfully updated.'
    else
      render :edit
    end
  end

  # DELETE /unit_trusts/1 or /unit_trusts/1.json
  def destroy
    @unit_trust.destroy!
    redirect_to [@portfolio, @unit_trust]
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_portfolio
      @portfolio = current_user.portfolio
    end
    
    def set_unit_trust
      @unit_trust = @portfolio.unit_trusts.find(params[:id])
    end

    # Only allow a list of trusted parameters through.
    def unit_trust_params
      params.require(:unit_trust).permit(:name, :unit_trust_type, :capital, :start_date, :start_price, :units, :dividend, :dividend_mode, :dividend_amount, :end_date, :end_price, :end_amount, :portfolio_id)
    end
end
