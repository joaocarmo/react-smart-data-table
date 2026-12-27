# react-smart-data-table

[![npm version](https://badge.fury.io/js/react-smart-data-table.svg)][npm]
[![Contributor Covenant](https://img.shields.io/badge/Contributor%20Covenant-3.0-ff69b4.svg)][contributor]
![Workflow Status](https://github.com/joaocarmo/react-smart-data-table/workflows/Tests/badge.svg)

A data table component for React that needs no configuration. Pass it an array
of objects with the same keys and it creates the table. You can style it with
any CSS framework or your own CSS.

## Features

- Readable column names, created from the object keys
- Column sorting, with an optional compare function for each column
- Row filtering, with the search term highlighted
- Column order and visibility, with optional toggles
- Pagination, with an optional custom component
- Data from an array or a URL
- Row click handler and row class names
- Optional rendering of:
  - URLs and email addresses as links
  - Image URLs as images
  - Booleans as words, such as "Yes" and "No"
- Custom rendering for each column

## Installation

The package requires React 19 and ships only ES modules. To load it with
`require`, you need Node.js `^20.19` or `>=22.12`.

```sh
npm install react-smart-data-table

# or

pnpm add react-smart-data-table
```

The basic styles are optional. You can also copy the file and use it as a base
for your own theme.

```js
import 'react-smart-data-table/css'
```

## Usage

```jsx
import { createRoot } from 'react-dom/client'
import SmartDataTable from 'react-smart-data-table'

const data = [
  { id: 1, fullName: 'Ada Lovelace', address: { city: 'London' } },
  { id: 2, fullName: 'Alan Turing', address: { city: 'Manchester' } },
]

createRoot(document.getElementById('app')).render(
  <SmartDataTable data={data} name="test-table" sortable />,
)
```

### Load data from a URL

When `data` is a string, the component uses it as a URL and loads the data with
[fetch][fetch]. The response must be JSON, with the content type
`application/json`.

By default, the rows come from the `data` key of the response. Use `dataKey` for
another key, or `dataKeyResolver` for a nested one. The table loads the data
again only when `data` or `dataKey` changes.

```jsx
// Response: { "status": "success", "users": [{ "id": 0 }, { "id": 1 }] }
<SmartDataTable data="/api/v1/user" dataKey="users" />

// Response: { "status": "success", "results": { "posts": [{ "id": 0 }] } }
const getPosts = (response) => response.results.posts

<SmartDataTable data="/api/v1/post" dataKeyResolver={getPosts} />
```

## Props

| Name               | Default               | Type                  | Description                                                                         |
| :----------------- | :-------------------- | :-------------------- | :---------------------------------------------------------------------------------- |
| className          | ''                    | string                | Class name of the table                                                             |
| data               |                       | array &#124; string   | Array of objects, which can be nested, or a URL                                     |
| dataKey            | 'data'                | string                | Key of the response that holds the rows. Use `''` when the response is the array    |
| dataKeyResolver    | null                  | function              | Gets the response and returns the rows. Replaces `dataKey`                          |
| dataRequestOptions | {}                    | object                | Options for `fetch`                                                                 |
| dataSampling       | 0                     | number                | Percentage of the rows used to find the columns. With 0, only the first row is used |
| dynamic            | false                 | boolean               | With a URL, updates the columns when props such as `orderedHeaders` change          |
| emptyTable         | null                  | element               | Shown when there are no rows                                                        |
| filterValue        | ''                    | string                | Shows only the rows that contain this text                                          |
| headers            | {}                    | object                | Settings for each column, see [headers](#headers)                                   |
| hideUnordered      | false                 | boolean               | Hides the columns that are not in `orderedHeaders`                                  |
| loader             | null                  | element               | Shown while the data loads from a URL                                               |
| name               | 'reactsmartdatatable' | string                | Name of the table, set as `data-table-name`                                         |
| onRowClick         |                       | function              | Called when a row is clicked, see [onRowClick](#onrowclick)                         |
| orderedHeaders     | []                    | array                 | Column keys in the order to show them                                               |
| paginator          | built-in              | component             | Custom pagination, see [paginator](#paginator)                                      |
| parseBool          | false                 | boolean &#124; object | Shows booleans as words, see [parseBool](#parsebool)                                |
| parseImg           | false                 | boolean &#124; object | Shows image URLs as images, see [parseImg](#parseimg)                               |
| perPage            | 0                     | number                | Rows per page. With 0, there is no pagination                                       |
| rowClassName       |                       | function              | Returns the class name of a row, see [rowClassName](#rowclassname)                  |
| sortable           | false                 | boolean               | Lets users sort the columns                                                         |
| withFooter         | false                 | boolean               | Repeats the header in the footer                                                    |
| withHeader         | true                  | boolean               | Shows the header                                                                    |
| withLinks          | false                 | boolean               | Shows URLs and email addresses as links                                             |
| withToggles        | false                 | boolean &#124; object | Shows the column toggles, see [withToggles](#withtoggles)                           |

> **Performance tip:** Define functions and objects outside your component, or
> wrap them with `useCallback` or `useMemo`. When your component renders with a
> new `onRowClick` or `rowClassName`, all rows render again. With a new
> `headers` object, the table also sorts and filters again.

### headers

Each key is a column key. Use dots for nested data, such as `'address.city'`.
All settings are optional:

| Name       | Default              | Description                                                                               |
| :--------- | :------------------- | :---------------------------------------------------------------------------------------- |
| text       | Created from the key | Column name                                                                               |
| invisible  | false                | Hides the column at first. Users can show it again with `withToggles`                     |
| sortable   | true                 | Lets users sort the column. Can be a compare function. Needs the `sortable` prop          |
| filterable | true                 | Includes the column in the filter                                                         |
| isImg      | false                | Always shows the value as an image, for URLs without an image extension. Needs `parseImg` |
| transform  |                      | Returns the cell content from `(value, index, row)`. `index` is the position on the page  |

```jsx
const headers = {
  fullName: {
    text: 'Name',
    sortable: (a, b) => a.fullName.localeCompare(b.fullName),
  },
  'address.city': {
    text: 'City',
    filterable: false,
  },
  // A key that is not in the data adds a column, for example for row actions
  actions: {
    text: 'Actions',
    sortable: false,
    filterable: false,
    transform: (value, index, row) => (
      <button onClick={() => deleteRow(row.id)}>Delete</button>
    ),
  },
}
```

The filter searches the text of the cells, including hidden columns. In a column
with `transform`, it searches the original value. Set `filterable` to `false` to
exclude a column.

### onRowClick

`tableData` holds the filtered and sorted rows of all pages. `rowIndex` is the
position of the row in `tableData`.

```js
const onRowClick = (event, { rowData, rowIndex, tableData }) => {
  // Both are the clicked row
  console.log(rowData, tableData[rowIndex])
}
```

### rowClassName

```js
// rowIndex starts at 0 on each page
const rowClassName = (rowData, rowIndex, tableData) =>
  rowIndex % 2 === 0 ? 'odd-row' : 'even-row'
```

### paginator

Your component gets the props below. They match the [Pagination][pagination]
component of Semantic UI.

```jsx
const CustomPaginator = ({ activePage, totalPages, onPageChange }) => (
  <button
    disabled={activePage === totalPages}
    onClick={(event) => onPageChange(event, { activePage: activePage + 1 })}
  >
    Next
  </button>
)

<SmartDataTable data={data} perPage={10} paginator={CustomPaginator} />
```

### parseBool

```js
// Default words
const parseBool = {
  yesWord: 'Yes',
  noWord: 'No',
}
```

### parseImg

```js
// Passed to <img />
const parseImg = {
  style: { width: '150px' },
  className: 'my-image',
}
```

### orderedHeaders / hideUnordered

The columns in `orderedHeaders` come first. The other columns follow in the order
of the data, unless you set `hideUnordered`.

```jsx
<SmartDataTable
  data={data}
  orderedHeaders={['fullName', 'address.city']}
  hideUnordered
/>
```

### withToggles

```js
// Column toggles with a "Select All" checkbox
const withToggles = { selectAll: true }

// Custom text for the checkbox
const withToggles = {
  selectAll: {
    locale: {
      selectAllWord: 'Select All',
      unSelectAllWord: 'Unselect All',
    },
  },
}
```

## Context

A custom `paginator` can read the state of the table with the
`useSmartDataTableContext` hook:

```jsx
import { useSmartDataTableContext } from 'react-smart-data-table'

const CustomPaginator = () => {
  const { activePage, sorting } = useSmartDataTableContext()

  return (
    <p>
      Page {activePage}, sorted by {sorting.key || 'nothing'}
    </p>
  )
}
```

`asyncData` holds the rows, also when `data` is an array. The `emptyTable` and
`loader` elements cannot read the state.

## Demos

- [All features, with Semantic UI][semantic] ([source code][example-source])
- [Somewhere I Belong][somewhere-i-belong], a dashboard to manage users and
  groups

## FAQ

- [Hide the pagination when there are few rows][hide-pagination]
- [Use the table with server-side rendering (SSR)][ssr-integration]
- [Handle a double click on a row][double-click]
- [Style a single column][column-selector]
- To control the active page, for example from the URL, call `onPageChange` in a
  custom [paginator](#paginator).

For other problems, open an issue.

## Contributing

See the [contributing guidelines][contribute].

<!-- References -->

[column-selector]: https://github.com/joaocarmo/react-smart-data-table/issues/62#issuecomment-1002973644
[contribute]: ./CONTRIBUTING.md
[contributor]: https://github.com/joaocarmo/.github/blob/main/CODE_OF_CONDUCT.md
[double-click]: https://github.com/joaocarmo/react-smart-data-table/issues/59#issuecomment-969371513
[example-source]: ./example/index.jsx
[fetch]: https://fetch.spec.whatwg.org/
[hide-pagination]: https://github.com/joaocarmo/react-smart-data-table/issues/42#issuecomment-828593880
[npm]: https://badge.fury.io/js/react-smart-data-table
[pagination]: https://react.semantic-ui.com/addons/pagination/
[semantic]: https://joaocarmo.com/react-smart-data-table/
[somewhere-i-belong]: https://github.com/joaocarmo/somewhere-i-belong
[ssr-integration]: https://github.com/joaocarmo/react-smart-data-table/issues/50#issuecomment-963060887
