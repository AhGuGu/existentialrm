class CreateStructuredNotes < ActiveRecord::Migration[7.1]
  def change
    create_table :structured_notes do |t|
      t.string :name
      t.integer :capital
      t.boolean :payout
      t.decimal :payout_percentage
      t.string :payout_frequency
      t.string :underlying1
      t.integer :underlying1_start_price
      t.string :underlying2
      t.integer :underlying2_start_price
      t.string :underlying3
      t.integer :underlying3_start_price
      t.string :underlying4
      t.integer :underlying4_start_price
      t.integer :tenor
      t.decimal :knock_out
      t.decimal :knock_in
      t.decimal :put_strike
      t.decimal :knock_out_step_down
      t.string :remarks
      t.references :portfolio, null: false, foreign_key: true

      t.timestamps
    end
  end
end
