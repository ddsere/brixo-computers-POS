export default class Item {
  constructor(id, name, price, quantity) {
    this._id = id
    this._name = name
    this._price = price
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

  get price() {
    return this._price
  }

  set price(price) {
    this._price = prce
  }

  get quantity() {
    return this._quantity
  }

  set quantity(quantity) {
    this._quantity = quantity
  }
}
