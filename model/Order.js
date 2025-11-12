export default class Item {
  constructor(id, name, date, quantity) {
    this._id = id
    this._name = name
    this._date = date
    this._quantity = quantity
    
  }

  get id() {
    return this._id
  }

  set id(id) {
    this._id = id
  }

  get name() {
    return this._name
  }

  set name(name) {
    this._name = name
  }

  get date() {
    return this._date
  }

  set date(date) {
    this._price = prce
  }

  get quantity() {
    return this._quantity
  }

  set quantity(quantity) {
    this._quantity = quantity
  }
}
