class CreateUnitTrusts < ActiveRecord::Migration[7.1]
  def change
    create_table :unit_trusts do |t|
      t.string :name
      t.string :unit_trust_type
      t.integer :capital
      t.date :start_date
      t.integer :start_price
      t.integer :units
      t.boolean :dividend
      t.string :dividend_mode
      t.integer :dividend_amount
      t.date :end_date
      t.integer :end_price
      t.integer :end_amount
      t.string :remarks
      t.references :portfolio, null: false, foreign_key: true

      t.timestamps
    end
  end
end
