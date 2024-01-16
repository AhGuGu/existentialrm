require "test_helper"

class BondsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @bond = bonds(:one)
  end

  test "should get index" do
    get bonds_url
    assert_response :success
  end

  test "should get new" do
    get new_bond_url
    assert_response :success
  end

  test "should create bond" do
    assert_difference("Bond.count") do
      post bonds_url, params: { bond: { call_date: @bond.call_date, callable_coupon: @bond.callable_coupon, capital: @bond.capital, coupon: @bond.coupon, coupon_amount: @bond.coupon_amount, coupon_mode: @bond.coupon_mode, end_price: @bond.end_price, mautirty_date: @bond.mautirty_date, name: @bond.name, perpetual: @bond.perpetual, portfolio_id: @bond.portfolio_id, start_price: @bond.start_price } }
    end

    assert_redirected_to bond_url(Bond.last)
  end

  test "should show bond" do
    get bond_url(@bond)
    assert_response :success
  end

  test "should get edit" do
    get edit_bond_url(@bond)
    assert_response :success
  end

  test "should update bond" do
    patch bond_url(@bond), params: { bond: { call_date: @bond.call_date, callable_coupon: @bond.callable_coupon, capital: @bond.capital, coupon: @bond.coupon, coupon_amount: @bond.coupon_amount, coupon_mode: @bond.coupon_mode, end_price: @bond.end_price, mautirty_date: @bond.mautirty_date, name: @bond.name, perpetual: @bond.perpetual, portfolio_id: @bond.portfolio_id, start_price: @bond.start_price } }
    assert_redirected_to bond_url(@bond)
  end

  test "should destroy bond" do
    assert_difference("Bond.count", -1) do
      delete bond_url(@bond)
    end

    assert_redirected_to bonds_url
  end
end
