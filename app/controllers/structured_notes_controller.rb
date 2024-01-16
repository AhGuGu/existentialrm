class StructuredNotesController < ApplicationController
  before_action :set_structured_note, only: %i[ show edit update destroy ]

  # GET /structured_notes or /structured_notes.json
  def index
    @structured_notes = StructuredNote.all
  end

  # GET /structured_notes/1 or /structured_notes/1.json
  def show
  end

  # GET /structured_notes/new
  def new
    @structured_note = StructuredNote.new
  end

  # GET /structured_notes/1/edit
  def edit
  end

  # POST /structured_notes or /structured_notes.json
  def create
    @structured_note = StructuredNote.new(structured_note_params)

    respond_to do |format|
      if @structured_note.save
        format.html { redirect_to structured_note_url(@structured_note), notice: "Structured note was successfully created." }
        format.json { render :show, status: :created, location: @structured_note }
      else
        format.html { render :new, status: :unprocessable_entity }
        format.json { render json: @structured_note.errors, status: :unprocessable_entity }
      end
    end
  end

  # PATCH/PUT /structured_notes/1 or /structured_notes/1.json
  def update
    respond_to do |format|
      if @structured_note.update(structured_note_params)
        format.html { redirect_to structured_note_url(@structured_note), notice: "Structured note was successfully updated." }
        format.json { render :show, status: :ok, location: @structured_note }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @structured_note.errors, status: :unprocessable_entity }
      end
    end
  end

  # DELETE /structured_notes/1 or /structured_notes/1.json
  def destroy
    @structured_note.destroy!

    respond_to do |format|
      format.html { redirect_to structured_notes_url, notice: "Structured note was successfully destroyed." }
      format.json { head :no_content }
    end
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_structured_note
      @structured_note = StructuredNote.find(params[:id])
    end

    # Only allow a list of trusted parameters through.
    def structured_note_params
      params.require(:structured_note).permit(:name, :capital, :payout, :payout_percentage, :payout_frequency, :underlying1, :underlying2, :underlying3, :underlying4, :tenor, :knock_out, :knock_in, :put_strike, :knock_out_step_down, :portfolio_id)
    end
end
