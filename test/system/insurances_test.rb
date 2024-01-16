require "application_system_test_case"

class InsurancesTest < ApplicationSystemTestCase
  setup do
    @insurance = insurances(:one)
  end

  test "visiting the index" do
    visit insurances_url
    assert_selector "h1", text: "Insurances"
  end

  test "should create insurance" do
    visit insurances_url
    click_on "New insurance"

    fill_in "Marturity amount", with: @insurance.marturity_amount
    fill_in "Maturity date", with: @insurance.maturity_date
    fill_in "Name", with: @insurance.name
    check "Payout" if @insurance.payout
    fill_in "Payout duration", with: @insurance.payout_duration
    fill_in "Payout mode", with: @insurance.payout_mode
    fill_in "Payout start", with: @insurance.payout_start
    fill_in "Portfolio", with: @insurance.portfolio_id
    fill_in "Premium mode", with: @insurance.premium_mode
    fill_in "Premium tenor", with: @insurance.premium_tenor
    fill_in "Tenor", with: @insurance.tenor
    fill_in "Type", with: @insurance.type
    click_on "Create Insurance"

    assert_text "Insurance was successfully created"
    click_on "Back"
  end

  test "should update Insurance" do
    visit insurance_url(@insurance)
    click_on "Edit this insurance", match: :first

    fill_in "Marturity amount", with: @insurance.marturity_amount
    fill_in "Maturity date", with: @insurance.maturity_date
    fill_in "Name", with: @insurance.name
    check "Payout" if @insurance.payout
    fill_in "Payout duration", with: @insurance.payout_duration
    fill_in "Payout mode", with: @insurance.payout_mode
    fill_in "Payout start", with: @insurance.payout_start
    fill_in "Portfolio", with: @insurance.portfolio_id
    fill_in "Premium mode", with: @insurance.premium_mode
    fill_in "Premium tenor", with: @insurance.premium_tenor
    fill_in "Tenor", with: @insurance.tenor
    fill_in "Type", with: @insurance.type
    click_on "Update Insurance"

    assert_text "Insurance was successfully updated"
    click_on "Back"
  end

  test "should destroy Insurance" do
    visit insurance_url(@insurance)
    click_on "Destroy this insurance", match: :first

    assert_text "Insurance was successfully destroyed"
  end
end
