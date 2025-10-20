class AddJobToUsers < ActiveRecord::Migration[8.0]
  def change
    add_column :users, :job, :string
  end
end
