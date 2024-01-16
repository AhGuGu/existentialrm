require "application_system_test_case"

class BondsTest < ApplicationSystemTestCase
  setup do
    @bond = bonds(:one)
  end

  test "visiting the index" do
    visit bonds_url
    assert_selector "h1", text: "Bonds"
  end

  test "should create bond" do
    visit bonds_url
    click_on "New bond"

    fill_in "Call date", with: @bond.call_date
    fill_in "Callable coupon", with: @bond.callable_coupon
    fill_in "Capital", with: @bond.capital
    check "Coupon" if @bond.coupon
    fill_in "Coupon amount", with: @bond.coupon_amount
    fill_in "Coupon mode", with: @bond.coupon_mode
    fill_in "End price", with: @bond.end_price
    fill_in "Mautirty date", with: @bond.mautirty_date
    fill_in "Name", with: @bond.name
    check "Perpetual" if @bond.perpetual
    fill_in "Portfolio", with: @bond.portfolio_id
    fill_in "Start price", with: @bond.start_price
    click_on "Create Bond"

    assert_text "Bond was successfully created"
    click_on "Back"
  end

  test "should update Bond" do
    visit bond_url(@bond)
    click_on "Edit this bond", match: :first

    fill_in "Call date", with: @bond.call_date
    fill_in "Callable coupon", with: @bond.callable_coupon
    fill_in "Capital", with: @bond.capital
    check "Coupon" if @bond.coupon
    fill_in "Coupon amount", with: @bond.coupon_amount
    fill_in "Coupon mode", with: @bond.coupon_mode
    fill_in "End price", with: @bond.end_price
    fill_in "Mautirty date", with: @bond.mautirty_date
    fill_in "Name", with: @bond.name
    check "Perpetual" if @bond.perpetual
    fill_in "Portfolio", with: @bond.portfolio_id
    fill_in "Start price", with: @bond.start_price
    click_on "Update Bond"

    assert_text "Bond was successfully updated"
    click_on "Back"
  end

  test "should destroy Bond" do
    visit bond_url(@bond)
    click_on "Destroy this bond", match: :first

    assert_text "Bond was successfully destroyed"
  end
end
