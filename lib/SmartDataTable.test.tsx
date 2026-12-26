import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import SmartDataTable, { useSmartDataTableContext } from './index.js'
import type { Headers, RowClickFn } from './helpers/functions.js'

type Row = { id: number; name: string }

const rows: Row[] = [
  { id: 1, name: 'Ada' },
  { id: 2, name: 'Alan' },
  { id: 3, name: 'Grace' },
]

const jsonResponse = (data: unknown) =>
  new Response(JSON.stringify(data), {
    headers: { 'content-type': 'application/json' },
  })

describe('filter after toggling columns', () => {
  it('should find values in a column that was hidden and shown again', () => {
    const { rerender } = render(<SmartDataTable data={rows} withToggles />)

    fireEvent.click(screen.getByLabelText('Name'))
    fireEvent.click(screen.getByLabelText('Name'))
    rerender(<SmartDataTable data={rows} withToggles filterValue="grace" />)

    expect(screen.getAllByRole('row')).toHaveLength(2)
  })
})

describe('filter', () => {
  const data = [
    { name: 'Ada', active: true, note: null },
    { name: 'Alan', active: false, note: 'a note' },
  ]

  it.each([
    ['indeed', 'Ada'],
    ['true', 'none'],
    ['null', 'none'],
  ])('should match the text of the cells: %s', (filterValue, expected) => {
    render(
      <SmartDataTable
        data={data}
        emptyTable="none"
        filterValue={filterValue}
        parseBool={{ yesWord: 'Indeed', noWord: 'Nope' }}
      />,
    )

    expect(screen.getByText(expected)).toBeInTheDocument()
    expect(screen.queryByText('Alan')).toBeNull()
  })
})

describe('column toggles', () => {
  it('should tick "Select All" only when all columns are visible', () => {
    render(
      <SmartDataTable
        data={rows}
        withToggles={{ selectAll: { locale: { unSelectAllWord: 'None' } } }}
      />,
    )
    const selectAll = screen.getByLabelText('None')

    expect(selectAll).toBeChecked()

    fireEvent.click(screen.getByLabelText('Name'))
    expect(selectAll).not.toBeChecked()

    fireEvent.click(selectAll)
    expect(selectAll).toBeChecked()
    expect(screen.getByText('Ada')).toBeInTheDocument()

    fireEvent.click(selectAll)
    expect(selectAll).not.toBeChecked()
    expect(screen.queryByText('Ada')).toBeNull()
  })

  it('should change only the table of the label', () => {
    render(
      <>
        <SmartDataTable data={rows} withToggles />
        <SmartDataTable data={rows} withToggles />
      </>,
    )

    fireEvent.click(screen.getAllByText('Name', { selector: 'label' })[1])

    const [first, second] = screen.getAllByRole('table')

    expect(within(first).queryByText('Ada')).toBeInTheDocument()
    expect(within(second).queryByText('Ada')).toBeNull()
  })
})

describe('headers prop', () => {
  const renderName = (text: string, invisible?: boolean) =>
    ({
      name: { transform: (): ReactNode => text, invisible },
    }) as unknown as Headers<Row>

  it('should use the current transform function', () => {
    const { rerender } = render(
      <SmartDataTable data={rows} headers={renderName('old')} />,
    )

    rerender(<SmartDataTable data={rows} headers={renderName('new')} />)

    expect(screen.queryByText('old')).toBeNull()
    expect(screen.getAllByText('new')).toHaveLength(3)
  })

  it('should keep the visibility the user chose', () => {
    const { rerender } = render(
      <SmartDataTable data={rows} headers={renderName('a')} withToggles />,
    )

    fireEvent.click(screen.getByLabelText('Name'))
    rerender(
      <SmartDataTable
        data={rows}
        headers={renderName('b', false)}
        withToggles
      />,
    )

    expect(screen.queryByText('b')).toBeNull()
  })

  it('should accept a column without settings', () => {
    render(<SmartDataTable data={rows} headers={{ name: undefined }} />)

    expect(screen.getByText('Ada')).toBeInTheDocument()
  })
})

describe('onRowClick', () => {
  it('should pass the position in tableData on every page', () => {
    const onRowClick = vi.fn<RowClickFn<Row>>()

    render(<SmartDataTable data={rows} perPage={2} onRowClick={onRowClick} />)
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByText('Grace'))

    const [, { rowData, rowIndex, tableData }] = onRowClick.mock.calls[0]

    expect(rowIndex).toBe(2)
    expect(tableData[rowIndex]).toBe(rowData)
  })
})

describe('pagination', () => {
  it('should show the last page when the active page no longer exists', () => {
    const { rerender } = render(<SmartDataTable data={rows} perPage={1} />)

    fireEvent.click(screen.getByRole('button', { name: '>>' }))
    rerender(<SmartDataTable data={rows} perPage={2} />)

    expect(screen.getByText('Grace')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '2' })).toHaveClass('active')

    rerender(<SmartDataTable data={rows.slice(0, 2)} perPage={2} />)

    expect(screen.getByText('Ada')).toBeInTheDocument()
  })
})

describe('sorting with the keyboard', () => {
  it('should sort only with Enter and Space', () => {
    render(<SmartDataTable data={rows} sortable />)
    const icon = screen.getAllByRole('button', { name: 'sorting column' })[0]

    fireEvent.keyDown(icon, { key: 'Tab' })
    expect(icon).toHaveClass('rsdt-sortable-icon')

    fireEvent.keyDown(icon, { key: 'Enter' })
    expect(icon).toHaveClass('rsdt-sortable-asc')

    fireEvent.keyDown(icon, { key: ' ' })
    expect(icon).toHaveClass('rsdt-sortable-desc')
  })
})

describe('useSmartDataTableContext()', () => {
  it('should return the rows and columns of an array', () => {
    const Summary = () => {
      const { asyncData, columns } = useSmartDataTableContext()

      return (
        <p>
          {asyncData.length} rows, {columns.length} columns
        </p>
      )
    }

    render(<SmartDataTable data={rows} perPage={2} paginator={Summary} />)

    expect(screen.getByText('3 rows, 2 columns')).toBeInTheDocument()
  })
})

describe('data from a URL', () => {
  // Resolves each request by hand, to control the order of the responses
  let respond: Record<string, (data: unknown) => Promise<void>>

  beforeEach(() => {
    respond = {}
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (url: string) =>
          new Promise<Response>((resolve) => {
            respond[url] = (data) =>
              act(async () => {
                resolve(jsonResponse(data))
                await new Promise((done) => setTimeout(done, 0))
              })
          }),
      ),
    )
  })

  afterEach(() => {
    vi.stubGlobal('fetch', fetchMock)
  })

  it('should not load again for new inline functions and objects', async () => {
    const table = () => (
      <SmartDataTable
        data="/rows"
        dataKeyResolver={(response) => response.items as Row[]}
        dataRequestOptions={{}}
      />
    )
    const { rerender } = render(table())

    await respond['/rows']({ items: rows })
    rerender(table())

    expect(screen.getByText('Ada')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('should ignore a slow response for a previous URL', async () => {
    const { rerender } = render(<SmartDataTable data="/one" />)

    rerender(<SmartDataTable data="/two" />)
    await respond['/two']({ data: [{ name: 'two' }] })
    await respond['/one']({ data: [{ name: 'one' }] })

    expect(screen.getByText('two')).toBeInTheDocument()
    expect(screen.queryByText('one')).toBeNull()
  })

  it('should show an array that replaces a URL while it loads', () => {
    const { rerender } = render(<SmartDataTable data="/one" loader="Loading" />)

    rerender(<SmartDataTable data={rows} loader="Loading" />)

    expect(screen.queryByText('Loading')).toBeNull()
    expect(screen.getByText('Ada')).toBeInTheDocument()
  })

  it('should show the columns of an array that replaces a loaded URL', async () => {
    const { rerender } = render(<SmartDataTable data="/one" />)

    await respond['/one']({ data: [{ old: 'one' }] })
    rerender(<SmartDataTable data={rows} />)

    expect(screen.getByText('Ada')).toBeInTheDocument()
  })
})
