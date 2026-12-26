import { useEffect, useLayoutEffect, useRef } from 'react'
import type { Dispatch } from 'react'
import type { TableReducerAction } from './useTableReducer.js'
import type { Column, UnknownObject } from '../helpers/functions.js'
import TableAction from '../helpers/table-action.enum.js'
import * as utils from '../helpers/functions.js'

interface UseAsyncDataOptions<T> {
  data: string | T[]
  dataKey: string
  dataKeyResolver: utils.KeyResolverFn<T>
  dataRequestOptions: RequestInit
  headers: utils.Headers<T>
  orderedHeaders: string[]
  hideUnordered: boolean
  dataSampling: number
  dispatch: Dispatch<TableReducerAction<T>>
}

export function useAsyncData<T = UnknownObject>({
  data,
  dataKey,
  dataKeyResolver,
  dataRequestOptions,
  headers,
  orderedHeaders,
  hideUnordered,
  dataSampling,
  dispatch,
}: UseAsyncDataOptions<T>): void {
  // Kept in a ref: inline functions and objects would fetch on every render
  const latestRef = useRef({
    dataKeyResolver,
    dataRequestOptions,
    headers,
    orderedHeaders,
    hideUnordered,
    dataSampling,
  })

  // A layout effect: a response can arrive before passive effects run
  useLayoutEffect(() => {
    latestRef.current = {
      dataKeyResolver,
      dataRequestOptions,
      headers,
      orderedHeaders,
      hideUnordered,
      dataSampling,
    }
  })

  useEffect(() => {
    if (!utils.isString(data)) {
      return
    }

    // Ignore a response that arrives after `data` changed
    let ignore = false

    const doFetch = async () => {
      dispatch({ type: TableAction.FetchStart })

      try {
        const asyncData = await utils.fetchData(data as string, {
          dataKey,
          dataKeyResolver: latestRef.current.dataKeyResolver,
          options: latestRef.current.dataRequestOptions,
        })

        if (ignore) {
          return
        }

        const currentDeps = latestRef.current

        const columns = utils.parseDataForColumns<T>(
          asyncData as T[],
          currentDeps.headers,
          currentDeps.orderedHeaders,
          currentDeps.hideUnordered,
          currentDeps.dataSampling,
        )

        dispatch({
          type: TableAction.FetchSuccess,
          asyncData: asyncData as T[],
          columns: columns as Column<T>[],
        })
      } catch (err: unknown) {
        if (ignore) {
          return
        }

        dispatch({ type: TableAction.FetchError })
        utils.errorPrint(err)
      }
    }

    void doFetch()

    return () => {
      ignore = true
    }
  }, [data, dataKey, dispatch])
}
