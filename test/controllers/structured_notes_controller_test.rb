require "test_helper"

class StructuredNotesControllerTest < ActionDispatch::IntegrationTest
  setup do
    @structured_note = structured_notes(:one)
  end

  test "should get index" do
    get structured_notes_url
    assert_response :success
  end

  test "should get new" do
    get new_structured_note_url
    assert_response :success
  end

  test "should create structured_note" do
    assert_difference("StructuredNote.count") do
      post structured_notes_url, params: { structured_note: { capital: @structured_note.capital, knock_in: @structured_note.knock_in, knock_out: @structured_note.knock_out, knock_out_step_down: @structured_note.knock_out_step_down, name: @structured_note.name, payout: @structured_note.payout, payout_frequency: @structured_note.payout_frequency, payout_percentage: @structured_note.payout_percentage, portfolio_id: @structured_note.portfolio_id, put_strike: @structured_note.put_strike, tenor: @structured_note.tenor, underlying1: @structured_note.underlying1, underlying2: @structured_note.underlying2, underlying3: @structured_note.underlying3, underlying4: @structured_note.underlying4 } }
    end

    assert_redirected_to structured_note_url(StructuredNote.last)
  end

  test "should show structured_note" do
    get structured_note_url(@structured_note)
    assert_response :success
  end

  test "should get edit" do
    get edit_structured_note_url(@structured_note)
    assert_response :success
  end

  test "should update structured_note" do
    patch structured_note_url(@structured_note), params: { structured_note: { capital: @structured_note.capital, knock_in: @structured_note.knock_in, knock_out: @structured_note.knock_out, knock_out_step_down: @structured_note.knock_out_step_down, name: @structured_note.name, payout: @structured_note.payout, payout_frequency: @structured_note.payout_frequency, payout_percentage: @structured_note.payout_percentage, portfolio_id: @structured_note.portfolio_id, put_strike: @structured_note.put_strike, tenor: @structured_note.tenor, underlying1: @structured_note.underlying1, underlying2: @structured_note.underlying2, underlying3: @structured_note.underlying3, underlying4: @structured_note.underlying4 } }
    assert_redirected_to structured_note_url(@structured_note)
  end

  test "should destroy structured_note" do
    assert_difference("StructuredNote.count", -1) do
      delete structured_note_url(@structured_note)
    end

    assert_redirected_to structured_notes_url
  end
end
