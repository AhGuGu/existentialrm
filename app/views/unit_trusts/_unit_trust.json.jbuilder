json.extract! unit_trust, :id, :name, :type, :capital, :start_date, :start_price, :units, :dividend, :dividend_mode, :dividend_amount, :end_date, :end_price, :end_amount, :portfolio_id, :created_at, :updated_at
json.url unit_trust_url(unit_trust, format: :json)
