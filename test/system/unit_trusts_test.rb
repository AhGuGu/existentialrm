require "application_system_test_case"

class UnitTrustsTest < ApplicationSystemTestCase
  setup do
    @unit_trust = unit_trusts(:one)
  end

  test "visiting the index" do
    visit unit_trusts_url
    assert_selector "h1", text: "Unit trusts"
  end

  test "should create unit trust" do
    visit unit_trusts_url
    click_on "New unit trust"

    fill_in "Capital", with: @unit_trust.capital
    check "Dividend" if @unit_trust.dividend
    fill_in "Dividend amount", with: @unit_trust.dividend_amount
    fill_in "Dividend mode", with: @unit_trust.dividend_mode
    fill_in "End amount", with: @unit_trust.end_amount
    fill_in "End date", with: @unit_trust.end_date
    fill_in "End price", with: @unit_trust.end_price
    fill_in "Name", with: @unit_trust.name
    fill_in "Portfolio", with: @unit_trust.portfolio_id
    fill_in "Start date", with: @unit_trust.start_date
    fill_in "Start price", with: @unit_trust.start_price
    fill_in "Type", with: @unit_trust.type
    fill_in "Units", with: @unit_trust.units
    click_on "Create Unit trust"

    assert_text "Unit trust was successfully created"
    click_on "Back"
  end

  test "should update Unit trust" do
    visit unit_trust_url(@unit_trust)
    click_on "Edit this unit trust", match: :first

    fill_in "Capital", with: @unit_trust.capital
    check "Dividend" if @unit_trust.dividend
    fill_in "Dividend amount", with: @unit_trust.dividend_amount
    fill_in "Dividend mode", with: @unit_trust.dividend_mode
    fill_in "End amount", with: @unit_trust.end_amount
    fill_in "End date", with: @unit_trust.end_date
    fill_in "End price", with: @unit_trust.end_price
    fill_in "Name", with: @unit_trust.name
    fill_in "Portfolio", with: @unit_trust.portfolio_id
    fill_in "Start date", with: @unit_trust.start_date
    fill_in "Start price", with: @unit_trust.start_price
    fill_in "Type", with: @unit_trust.type
    fill_in "Units", with: @unit_trust.units
    click_on "Update Unit trust"

    assert_text "Unit trust was successfully updated"
    click_on "Back"
  end

  test "should destroy Unit trust" do
    visit unit_trust_url(@unit_trust)
    click_on "Destroy this unit trust", match: :first

    assert_text "Unit trust was successfully destroyed"
  end
end
