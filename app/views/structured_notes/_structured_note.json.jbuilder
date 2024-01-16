json.extract! structured_note, :id, :name, :capital, :payout, :payout_percentage, :payout_frequency, :underlying1, :underlying2, :underlying3, :underlying4, :tenor, :knock_out, :knock_in, :put_strike, :knock_out_step_down, :portfolio_id, :created_at, :updated_at
json.url structured_note_url(structured_note, format: :json)
