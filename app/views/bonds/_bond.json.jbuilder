json.extract! bond, :id, :name, :norminal_amount, :settled_amount, :start_date, :start_price, :coupon, :coupon_amount, :coupon_mode, :perpetual, :call_date, :callable_coupon, :maturity_date, :end_date, :end_price, :remarks, :portfolio_id, :created_at, :updated_at
json.url bond_url(bond, format: :json)
