class CreateInsurances < ActiveRecord::Migration[7.1]
  def change
    create_table :insurances do |t|
      t.string :name
      t.string :insurance_type
      t.integer :premium
      t.string :premium_mode
      t.integer :premium_tenor
      t.integer :tenor
      t.integer :payout
      t.integer :payout_amount
      t.date :payout_start
      t.string :payout_mode
      t.integer :payout_duration
      t.date :maturity_date
      t.integer :marturity_amount
      t.references :portfolio, null: false, foreign_key: true

      t.timestamps
    end
  end
end
