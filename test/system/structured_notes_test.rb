require "application_system_test_case"

class StructuredNotesTest < ApplicationSystemTestCase
  setup do
    @structured_note = structured_notes(:one)
  end

  test "visiting the index" do
    visit structured_notes_url
    assert_selector "h1", text: "Structured notes"
  end

  test "should create structured note" do
    visit structured_notes_url
    click_on "New structured note"

    fill_in "Capital", with: @structured_note.capital
    fill_in "Knock in", with: @structured_note.knock_in
    fill_in "Knock out", with: @structured_note.knock_out
    fill_in "Knock out step down", with: @structured_note.knock_out_step_down
    fill_in "Name", with: @structured_note.name
    check "Payout" if @structured_note.payout
    fill_in "Payout frequency", with: @structured_note.payout_frequency
    fill_in "Payout percentage", with: @structured_note.payout_percentage
    fill_in "Portfolio", with: @structured_note.portfolio_id
    fill_in "Put strike", with: @structured_note.put_strike
    fill_in "Tenor", with: @structured_note.tenor
    fill_in "Underlying1", with: @structured_note.underlying1
    fill_in "Underlying2", with: @structured_note.underlying2
    fill_in "Underlying3", with: @structured_note.underlying3
    fill_in "Underlying4", with: @structured_note.underlying4
    click_on "Create Structured note"

    assert_text "Structured note was successfully created"
    click_on "Back"
  end

  test "should update Structured note" do
    visit structured_note_url(@structured_note)
    click_on "Edit this structured note", match: :first

    fill_in "Capital", with: @structured_note.capital
    fill_in "Knock in", with: @structured_note.knock_in
    fill_in "Knock out", with: @structured_note.knock_out
    fill_in "Knock out step down", with: @structured_note.knock_out_step_down
    fill_in "Name", with: @structured_note.name
    check "Payout" if @structured_note.payout
    fill_in "Payout frequency", with: @structured_note.payout_frequency
    fill_in "Payout percentage", with: @structured_note.payout_percentage
    fill_in "Portfolio", with: @structured_note.portfolio_id
    fill_in "Put strike", with: @structured_note.put_strike
    fill_in "Tenor", with: @structured_note.tenor
    fill_in "Underlying1", with: @structured_note.underlying1
    fill_in "Underlying2", with: @structured_note.underlying2
    fill_in "Underlying3", with: @structured_note.underlying3
    fill_in "Underlying4", with: @structured_note.underlying4
    click_on "Update Structured note"

    assert_text "Structured note was successfully updated"
    click_on "Back"
  end

  test "should destroy Structured note" do
    visit structured_note_url(@structured_note)
    click_on "Destroy this structured note", match: :first

    assert_text "Structured note was successfully destroyed"
  end
end
