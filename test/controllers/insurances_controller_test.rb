require "test_helper"

class InsurancesControllerTest < ActionDispatch::IntegrationTest
  setup do
    @insurance = insurances(:one)
  end

  test "should get index" do
    get insurances_url
    assert_response :success
  end

  test "should get new" do
    get new_insurance_url
    assert_response :success
  end

  test "should create insurance" do
    assert_difference("Insurance.count") do
      post insurances_url, params: { insurance: { marturity_amount: @insurance.marturity_amount, maturity_date: @insurance.maturity_date, name: @insurance.name, payout: @insurance.payout, payout_duration: @insurance.payout_duration, payout_mode: @insurance.payout_mode, payout_start: @insurance.payout_start, portfolio_id: @insurance.portfolio_id, premium_mode: @insurance.premium_mode, premium_tenor: @insurance.premium_tenor, tenor: @insurance.tenor, type: @insurance.type } }
    end

    assert_redirected_to insurance_url(Insurance.last)
  end

  test "should show insurance" do
    get insurance_url(@insurance)
    assert_response :success
  end

  test "should get edit" do
    get edit_insurance_url(@insurance)
    assert_response :success
  end

  test "should update insurance" do
    patch insurance_url(@insurance), params: { insurance: { marturity_amount: @insurance.marturity_amount, maturity_date: @insurance.maturity_date, name: @insurance.name, payout: @insurance.payout, payout_duration: @insurance.payout_duration, payout_mode: @insurance.payout_mode, payout_start: @insurance.payout_start, portfolio_id: @insurance.portfolio_id, premium_mode: @insurance.premium_mode, premium_tenor: @insurance.premium_tenor, tenor: @insurance.tenor, type: @insurance.type } }
    assert_redirected_to insurance_url(@insurance)
  end

  test "should destroy insurance" do
    assert_difference("Insurance.count", -1) do
      delete insurance_url(@insurance)
    end

    assert_redirected_to insurances_url
  end
end
