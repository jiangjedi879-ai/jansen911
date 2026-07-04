const assert = require('node:assert/strict')
const { getCities, searchCities } = require('../data/cities')

const allCities = getCities()

assert.equal(typeof searchCities, 'function')
assert.deepEqual(
  searchCities('北').map((city) => city.name),
  ['北京']
)
assert.deepEqual(searchCities('   '), allCities)
assert.deepEqual(searchCities('不存在的城市'), [])

console.log('cities tests passed')
