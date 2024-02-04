class InsurancesController < ApplicationController
  before_action :authenticate_user! # Ensure user is logged in
  before_action :set_portfolio
  before_action :set_insurance, only: [:show, :edit, :update, :destroy]

  # GET /portfolios/:portfolio_id/insurances
  def index
    @insurances = @portfolio.insurances
    respond_to do |format|
      format.html # continue to support HTML
      format.json { render json: @insurances }
    end
  end

  # GET /portfolios/:portfolio_id/insurances/:id
  def show
    
  end

  # GET /portfolios/:portfolio_id/insurances/new
  def new
    @insurance = @portfolio.insurances.build
  end

  # POST /portfolios/:portfolio_id/insurances
  def create
    @insurance = @portfolio.insurances.build(insurance_params)

    if @insurance.save
      redirect_to [@portfolio, @insurance], notice: 'Insurance was successfully created.'
    else
      render :new
    end
  end

  # GET /portfolios/:portfolio_id/insurances/:id/edit
  def edit
  end

  # PATCH/PUT /portfolios/:portfolio_id/insurances/:id
  def update
    if @insurance.update(insurance_params)
      redirect_to [@portfolio, @insurance], notice: 'Insurance was successfully updated.'
    else
      render :edit
    end
  end

  # DELETE /portfolios/:portfolio_id/insurances/:id
  def destroy
    @insurance.destroy
    redirect_to portfolio_insurances_url(@portfolio), notice: 'Insurance was successfully destroyed.'
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_portfolio
      @portfolio = current_user.portfolio
    end

    def set_insurance
      @insurance = @portfolio.insurances.find(params[:id])
    end
    # Only allow a list of trusted parameters through.
    def insurance_params
      params.require(:insurance).permit(:name, :insurance_type, :premium, :premium_mode, :premium_tenor, :tenor, :payout_amount, :payout_start, :payout_mode, :payout_duration, :maturity_date, :marturity_amount, :remarks, :portfolio_id)
    end
end
