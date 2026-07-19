# AAA Examples with Jest

## Unit test

```js
describe('when the sale is below the exemption threshold', () => {
  let result

  beforeEach(() => {
    const operation = { operation: 'sell', quantity: 100, unitCost: 100 }
    const state = { averageCost: 80, totalLoss: 0 }

    result = calculateOperationTax(state, operation)
  })

  it('returns no tax', () => {
    expect(result).toEqual({ tax: '0.00' })
  })
})
```

Keep Arrange and Act in the hook. Leave only one `expect` statement inside `it`.

## Expected error

```js
describe('when the operation has a negative quantity', () => {
  let error

  beforeEach(() => {
    const operation = { operation: 'buy', quantity: -1, unitCost: 10 }
    error = undefined

    try {
      parseOperation(operation)
    } catch (caughtError) {
      error = caughtError
    }
  })

  it('rejects the operation', () => {
    expect(error).toHaveProperty('message', 'quantity must be positive')
  })
})
```

Capture the error during Act so the action is not performed inside `expect`.

## Asynchronous behavior

```js
describe('when processing a taxable operation', () => {
  let repository

  beforeEach(async () => {
    repository = { save: jest.fn().mockResolvedValue(undefined) }
    const service = createTaxService(repository)
    const operation = { operation: 'sell', quantity: 100, unitCost: 300 }

    await service.process(operation)
  })

  it('persists the calculated tax', () => {
    expect(repository.save).toHaveBeenCalledWith({ tax: '4000.00' })
  })
})
```

Await the Promise in the hook. Do not use `done` together with `async`.

## Parameterized cases

```js
describe.each([
  { quantity: 0, valid: false },
  { quantity: -1, valid: false },
  { quantity: 1, valid: true },
])('when quantity is $quantity', ({ quantity, valid }) => {
  let result

  beforeEach(() => {
    const operation = { operation: 'buy', quantity, unitCost: 10 }

    result = isValidOperation(operation)
  })

  it(`reports validity as ${valid}`, () => {
    expect(result).toBe(valid)
  })
})
```

Use `describe.each` to make case data available to the hook. Separate cases that require conceptually different setup, actions, or results.

## Brittle test signals

- A name such as `calls helper` that does not state the business result.
- A broad assertion such as `toBeTruthy()` when the exact value is known.
- Mocking every collaborator of a pure function.
- Mutable state created outside the test and shared across scenarios.
- A listener, callback, or Promise whose completion is not awaited.
- An expectation calculated with the same formula or function used in production.
- Multiple separate actions followed by assertions about independent behaviors.
- Arrange or Act declared inside `it`.
- More than one `expect` statement in the same `it`.
