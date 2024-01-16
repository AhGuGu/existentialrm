class Portfolio < ApplicationRecord
  belongs_to :user
  has_many :insurances
  has_many :structured_notes
  has_many :bonds
  has_many :unit_trusts
end
