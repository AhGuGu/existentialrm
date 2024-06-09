import { Controller } from "@hotwired/stimulus"

// Connects to data-controller="bonds"
export default class extends Controller {
  connect() {
    console.log("Connected")
  }
}
