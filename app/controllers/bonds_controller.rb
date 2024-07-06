class BondsController < ApplicationController
  before_action :authenticate_user! # Ensure user is logged in
  before_action :set_portfolio
  before_action :set_bond, only: [:show, :edit, :update, :destroy]

  # GET /bonds or /bonds.json
  def index
    @bonds = @portfolio.bonds
    @bond = Bond.new
    respond_to do |format|
      format.html # continue to support HTML
      format.json { render json: @bonds }
  end
end

  # GET /bonds/1 or /bonds/1.json
  def show
  end

  # GET /bonds/new
  def new
    @bond = @portfolio.bonds.build
  end

  # GET /bonds/1/edit
  def edit
  end

  # POST /bonds or /bonds.json
  def create
    @bond = @portfolio.bonds.build(bond_params)

    if @bond.save
      redirect_to [@portfolio, @bond], notice: 'Bond was successfully created.'
    else
      render :new
    end
  end

  # PATCH/PUT /bonds/1 or /bonds/1.json
  def update
    if @bond.update(bond_params)
      redirect_to [@portfolio, @bond], notice: 'bond was successfully updated.'
    else
      render :edit
    end
  end

  # DELETE /bonds/1 or /bonds/1.json
  def destroy
    @bond.destroy
    redirect_to portfolio_bonds_url(@portfolio), notice: 'bond was successfully destroyed.'
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_portfolio
      @portfolio = current_user.portfolio
    end

    def set_bond
      @bond = @portfolio.bonds.find(params[:id])
    end

    # Only allow a list of trusted parameters through.
    def bond_params
      params.require(:bond).permit(:name, :norminal_amount, :settled_amount, :start_date, :start_price, :coupon, :coupon_amount, :coupon_mode, :perpetual, :call_date, :callable_coupon, :maturity_date, :end_price, :end_date, :remarks, :portfolio_id)
    end
end
