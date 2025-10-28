class StructuredNotesController < ApplicationController
  before_action :authenticate_user!
  before_action :set_portfolio
  before_action :set_structured_note, only: %i[ show edit update destroy ]

  def index
    @structured_notes = @portfolio.structured_notes.order(created_at: :desc)
    respond_to do |format|
    format.html
    format.json { render json: @structured_notes.as_json(only: %i[id name capital payout_percentage tenor underlying1 underlying2 underlying3 underlying4]) }
  end
  end

  def show; end

  def new
    @structured_note = @portfolio.structured_notes.new
  end

  def edit; end

  def create
    @structured_note = @portfolio.structured_notes.new(structured_note_params)
    respond_to do |format|
      if @structured_note.save
        format.html { redirect_to [@portfolio, @structured_note], notice: "Structured note was successfully created." }
        format.json { render :show, status: :created, location: [@portfolio, @structured_note] }
      else
        format.html { render :new, status: :unprocessable_entity }
        format.json { render json: @structured_note.errors, status: :unprocessable_entity }
      end
    end
  end

  def update
    respond_to do |format|
      if @structured_note.update(structured_note_params)
        format.html { redirect_to [@portfolio, @structured_note], notice: "Structured note was successfully updated." }
        format.json { render :show, status: :ok, location: [@portfolio, @structured_note] }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @structured_note.errors, status: :unprocessable_entity }
      end
    end
  end

  def destroy
    @structured_note.destroy!
    respond_to do |format|
      format.html { redirect_to portfolio_structured_notes_url(@portfolio), notice: "Structured note was successfully destroyed." }
      format.json { head :no_content }
    end
  end

  private

  def set_portfolio
    @portfolio = current_user.portfolio
    # Optional: ensure nested URL matches the only portfolio
    if @portfolio.nil? || (params[:portfolio_id].present? && @portfolio.id.to_s != params[:portfolio_id].to_s)
      head :not_found
    end
  end

  def set_structured_note
    @structured_note = @portfolio.structured_notes.find(params[:id])
  end

  def structured_note_params
    # Do NOT permit :portfolio_id when you build via @portfolio.structured_notes.new
    params.require(:structured_note).permit(
      :name, :capital, :payout, :payout_percentage, :payout_frequency,
      :underlying1, :underlying2, :underlying3, :underlying4,
      :tenor, :knock_out, :knock_in, :put_strike, :knock_out_step_down
    )
  end
end
