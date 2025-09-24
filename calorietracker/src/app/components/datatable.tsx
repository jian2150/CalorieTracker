// "use client"

// import * as React from "react"
// import {
//   ColumnDef,
//   flexRender,
//   getCoreRowModel,
//   getFilteredRowModel,
//   getPaginationRowModel,
//   getSortedRowModel,
//   SortingState,
//   useReactTable,
// } from "@tanstack/react-table"
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table"
// import { Button } from "@/components/ui/button"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { Label } from "@/components/ui/label"
// import { Badge } from "@/components/ui/badge"
// import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconLoader } from "@tabler/icons-react"
// import { toast } from "sonner"

// import { collection, getDocs, query, where, Timestamp } from "firebase/firestore"
// import { auth, db } from "../firebase/firebaseConfig"

// type RowData = {
//   id: number
//   name: string
//   createdAt: Date
//   calories: number
// }

// const columns: ColumnDef<RowData>[] = [
//   {
//     accessorKey: "name",
//     header: "Name",
//     cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
//   },
//   {
//     accessorKey: "createdAt",
//     header: "Time",
//     cell: ({ row }) => {
//       const d = row.original.createdAt
//       return <span className="text-muted-foreground">{d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
//     },
//     sortingFn: (a, b, columnId) => {
//       const da = (a.getValue(columnId) as Date).getTime()
//       const dbb = (b.getValue(columnId) as Date).getTime()
//       return da - dbb
//     },
//   },
//   {
//     accessorKey: "calories",
//     header: () => <div className="w-full text-right">Calories</div>,
//     cell: ({ row }) => <div className="text-right">{row.original.calories}</div>,
//   },
// ]

// export function Calorietable({
//   collectionName = "calorie_entries",
//   scopeToUser = true,
// }: {
//   collectionName?: string
//   scopeToUser?: boolean
// }) {
//   const [rows, setRows] = React.useState<RowData[]>([])
//   const [sorting, setSorting] = React.useState<SortingState>([{ id: "createdAt", desc: false }])
//   const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
//   const [loading, setLoading] = React.useState(false)
//   const [error, setError] = React.useState<string | null>(null)

//   const startOfToday = React.useMemo(() => {
//     const d = new Date()
//     d.setHours(0, 0, 0, 0)
//     return d
//   }, [])
//   const endOfToday = React.useMemo(() => {
//     const d = new Date(startOfToday)
//     d.setDate(d.getDate() + 1)
//     return d
//   }, [startOfToday])

//   const refresh = React.useCallback(async () => {
//     setLoading(true)
//     setError(null)
//     try {
//       const u = auth.currentUser
//       const constraints = [
//         where("createdAt", ">=", Timestamp.fromDate(startOfToday)),
//         where("createdAt", "<", Timestamp.fromDate(endOfToday)),
//       ]
//       if (scopeToUser && u?.uid) constraints.unshift(where("uid", "==", u.uid))

//       const qRef = query(collection(db, collectionName), ...constraints)
//       const snap = await getDocs(qRef)

//       const out: RowData[] = []
//       let i = 1
//       snap.forEach((doc) => {
//         const d = doc.data() as any
//         const createdAt =
//           d.createdAt instanceof Timestamp
//             ? d.createdAt.toDate()
//             : d.createdAt
//             ? new Date(d.createdAt)
//             : new Date()
//         out.push({
//           id: i++,
//           name: String(d.name ?? "Unknown"),
//           createdAt,
//           calories: typeof d.calories === "number" ? d.calories : Number(d.calories ?? 0),
//         })
//       })

//       out.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
//       setRows(out)
//       setPagination((p) => ({ ...p, pageIndex: 0 }))
//     } catch (e: any) {
//       console.error(e)
//       setError("Failed to load today's entries.")
//       toast.error("Failed to load today's entries.")
//     } finally {
//       setLoading(false)
//     }
//   }, [collectionName, scopeToUser, startOfToday, endOfToday])

//   React.useEffect(() => {
//     console.log ("auth is ",auth)
//     refresh()
//   }, [refresh])

//   const table = useReactTable({
//     data: rows,
//     columns,
//     state: { sorting, pagination },
//     onSortingChange: setSorting,
//     onPaginationChange: setPagination,
//     getCoreRowModel: getCoreRowModel(),
//     getSortedRowModel: getSortedRowModel(),
//     getFilteredRowModel: getFilteredRowModel(),
//     getPaginationRowModel: getPaginationRowModel(),
//   })

//   return (
//     <div className="w-full flex flex-col gap-4">
//       <div className="flex items-center justify-between px-4 lg:px-0">
//         <div className="flex items-center gap-2">
//           <Badge variant="secondary">Outline</Badge>
//         </div>
//         <Button variant="outline" size="sm" onClick={refresh} disabled={loading}>
//           {loading ? <IconLoader className="animate-spin" /> : null}
//           {loading ? " Loading..." : "Refresh"}
//         </Button>
//       </div>

//       {error && (
//         <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
//           {error}
//         </div>
//       )}

//       <div className="overflow-hidden rounded-lg border">
//         <Table>
//           <TableHeader className="bg-muted sticky top-0 z-10">
//             {table.getHeaderGroups().map((hg) => (
//               <TableRow key={hg.id}>
//                 {hg.headers.map((h) => (
//                   <TableHead key={h.id}>
//                     {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
//                   </TableHead>
//                 ))}
//               </TableRow>
//             ))}
//           </TableHeader>
//           <TableBody>
//             {loading ? (
//               <TableRow>
//                 <TableCell colSpan={columns.length} className="h-24 text-center">
//                   Loading…
//                 </TableCell>
//               </TableRow>
//             ) : table.getRowModel().rows.length ? (
//               table.getRowModel().rows.map((row) => (
//                 <TableRow key={row.id}>
//                   {row.getVisibleCells().map((cell) => (
//                     <TableCell key={cell.id}>
//                       {flexRender(cell.column.columnDef.cell, cell.getContext())}
//                     </TableCell>
//                   ))}
//                 </TableRow>
//               ))
//             ) : (
//               <TableRow>
//                 <TableCell colSpan={columns.length} className="h-24 text-center">
//                   No entries for today.
//                 </TableCell>
//               </TableRow>
//             )}
//           </TableBody>
//         </Table>
//       </div>

//       <div className="flex items-center justify-between">
//         <div className="hidden items-center gap-2 lg:flex">
//           <Label htmlFor="rows-per-page" className="text-sm font-medium">
//             Rows per page
//           </Label>
//           <Select
//             value={`${table.getState().pagination.pageSize}`}
//             onValueChange={(value) => table.setPageSize(Number(value))}
//           >
//             <SelectTrigger size="sm" className="w-20" id="rows-per-page">
//               <SelectValue placeholder={table.getState().pagination.pageSize} />
//             </SelectTrigger>
//             <SelectContent side="top">
//               {[10, 20, 30, 40, 50].map((ps) => (
//                 <SelectItem key={ps} value={`${ps}`}>
//                   {ps}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>
//         <div className="flex w-fit items-center justify-center text-sm font-medium">
//           Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
//         </div>
//         <div className="ml-auto flex items-center gap-2 lg:ml-0">
//           <Button
//             variant="outline"
//             className="hidden h-8 w-8 p-0 lg:flex"
//             onClick={() => table.setPageIndex(0)}
//             disabled={!table.getCanPreviousPage()}
//           >
//             <span className="sr-only">First</span>
//             <IconChevronsLeft />
//           </Button>
//           <Button
//             variant="outline"
//             className="size-8"
//             size="icon"
//             onClick={() => table.previousPage()}
//             disabled={!table.getCanPreviousPage()}
//           >
//             <span className="sr-only">Prev</span>
//             <IconChevronLeft />
//           </Button>
//           <Button
//             variant="outline"
//             className="size-8"
//             size="icon"
//             onClick={() => table.nextPage()}
//             disabled={!table.getCanNextPage()}
//           >
//             <span className="sr-only">Next</span>
//             <IconChevronRight />
//           </Button>
//           <Button
//             variant="outline"
//             className="hidden size-8 lg:flex"
//             size="icon"
//             onClick={() => table.setPageIndex(table.getPageCount() - 1)}
//             disabled={!table.getCanNextPage()}
//           >
//             <span className="sr-only">Last</span>
//             <IconChevronsRight />
//           </Button>
//         </div>
//       </div>
//     </div>
//   )
// }
"use client"

import * as React from "react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconLoader } from "@tabler/icons-react"
import { toast } from "sonner"

import { collection, getDocs, query, where, Timestamp } from "firebase/firestore"
import { db } from "../firebase/firebaseConfig"
import { useAuth } from "../firebase/authContext";
type RowData = {
  id: number
  name: string
  createdAt: Date
  calories: number
}

const columns: ColumnDef<RowData>[] = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "createdAt",
    header: "Time",
    cell: ({ row }) => {
      const d = row.original.createdAt
      return (
        <span className="text-muted-foreground">
          {d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
        </span>
      )
    },
    sortingFn: (a, b, columnId) => {
      const da = (a.getValue(columnId) as Date).getTime()
      const dbb = (b.getValue(columnId) as Date).getTime()
      return da - dbb
    },
  },
  {
    accessorKey: "calories",
    header: () => <div className="w-full text-right">Calories</div>,
    cell: ({ row }) => <div className="text-right">{row.original.calories}</div>,
  },
]

export function Calorietable({
  collectionName = "calorie_entries",
  scopeToUser = true,
}: {
  collectionName?: string
  scopeToUser?: boolean
}) {
  const { user, loading: authLoading } = useAuth() 

  const [rows, setRows] = React.useState<RowData[]>([])
  const [sorting, setSorting] = React.useState<SortingState>([{ id: "createdAt", desc: false }])
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const startOfToday = React.useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])
  const endOfToday = React.useMemo(() => {
    const d = new Date(startOfToday)
    d.setDate(d.getDate() + 1)
    return d
  }, [startOfToday])

  const refresh = React.useCallback(async () => {
    if (authLoading) return 
    if (scopeToUser && !user) {
      setRows([])
      return
    }

    setLoading(true)
    setError(null)
    try {
      const constraints = [
        where("createdAt", ">=", Timestamp.fromDate(startOfToday)),
        where("createdAt", "<", Timestamp.fromDate(endOfToday)),
      ]
      if (scopeToUser && user?.uid) constraints.unshift(where("uid", "==", user.uid))

      const qRef = query(collection(db, collectionName), ...constraints)
      const snap = await getDocs(qRef)

      const out: RowData[] = []
      let i = 1
      snap.forEach((docSnap) => {
        const d = docSnap.data() as any
        const createdAt =
          d.createdAt instanceof Timestamp
            ? d.createdAt.toDate()
            : d.createdAt
            ? new Date(d.createdAt)
            : new Date()
        out.push({
          id: i++,
          name: String(d.name ?? "Unknown"),
          createdAt,
          calories: typeof d.calories === "number" ? d.calories : Number(d.calories ?? 0),
        })
      })

      out.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      setRows(out)
      setPagination((p) => ({ ...p, pageIndex: 0 }))
    } catch (e: any) {
      console.error(e)
      setError("Failed to load today's entries.")
      toast.error("Failed to load today's entries.")
    } finally {
      setLoading(false)
    }
  }, [collectionName, scopeToUser, startOfToday, endOfToday, user, authLoading])

  React.useEffect(() => {
    refresh()
  }, [refresh])

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="flex items-center justify-between px-4 lg:px-0">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">Outline</Badge>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} disabled={loading || authLoading}>
          {loading ? <IconLoader className="animate-spin" /> : null}
          {loading ? " Loading..." : "Refresh"}
        </Button>
      </div>

      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted sticky top-0 z-10">
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading || authLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  Loading…
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No entries for today.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between">
        <div className="hidden items-center gap-2 lg:flex">
          <Label htmlFor="rows-per-page" className="text-sm font-medium">
            Rows per page
          </Label>
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => table.setPageSize(Number(value))}
          >
            <SelectTrigger size="sm" className="w-20" id="rows-per-page">
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {[10, 20, 30, 40, 50].map((ps) => (
                <SelectItem key={ps} value={`${ps}`}>
                  {ps}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-fit items-center justify-center text-sm font-medium">
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">First</span>
            <IconChevronsLeft />
          </Button>
          <Button
            variant="outline"
            className="size-8"
            size="icon"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <span className="sr-only">Prev</span>
            <IconChevronLeft />
          </Button>
          <Button
            variant="outline"
            className="size-8"
            size="icon"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Next</span>
            <IconChevronRight />
          </Button>
          <Button
            variant="outline"
            className="hidden size-8 lg:flex"
            size="icon"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <span className="sr-only">Last</span>
            <IconChevronsRight />
          </Button>
        </div>
      </div>
    </div>
  )
}
