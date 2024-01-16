require "test_helper"

class UnitTrustsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @unit_trust = unit_trusts(:one)
  end

  test "should get index" do
    get unit_trusts_url
    assert_response :success
  end

  test "should get new" do
    get new_unit_trust_url
    assert_response :success
  end

  test "should create unit_trust" do
    assert_difference("UnitTrust.count") do
      post unit_trusts_url, params: { unit_trust: { capital: @unit_trust.capital, dividend: @unit_trust.dividend, dividend_amount: @unit_trust.dividend_amount, dividend_mode: @unit_trust.dividend_mode, end_amount: @unit_trust.end_amount, end_date: @unit_trust.end_date, end_price: @unit_trust.end_price, name: @unit_trust.name, portfolio_id: @unit_trust.portfolio_id, start_date: @unit_trust.start_date, start_price: @unit_trust.start_price, type: @unit_trust.type, units: @unit_trust.units } }
    end

    assert_redirected_to unit_trust_url(UnitTrust.last)
  end

  test "should show unit_trust" do
    get unit_trust_url(@unit_trust)
    assert_response :success
  end

  test "should get edit" do
    get edit_unit_trust_url(@unit_trust)
    assert_response :success
  end

  test "should update unit_trust" do
    patch unit_trust_url(@unit_trust), params: { unit_trust: { capital: @unit_trust.capital, dividend: @unit_trust.dividend, dividend_amount: @unit_trust.dividend_amount, dividend_mode: @unit_trust.dividend_mode, end_amount: @unit_trust.end_amount, end_date: @unit_trust.end_date, end_price: @unit_trust.end_price, name: @unit_trust.name, portfolio_id: @unit_trust.portfolio_id, start_date: @unit_trust.start_date, start_price: @unit_trust.start_price, type: @unit_trust.type, units: @unit_trust.units } }
    assert_redirected_to unit_trust_url(@unit_trust)
  end

  test "should destroy unit_trust" do
    assert_difference("UnitTrust.count", -1) do
      delete unit_trust_url(@unit_trust)
    end

    assert_redirected_to unit_trusts_url
  end
end
