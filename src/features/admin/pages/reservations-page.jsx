import { useState } from "react"
import dayjs from "dayjs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { PageHeader } from "@/components/dashboard/page-header"
import { Panel } from "@/components/dashboard/panel"
import { DataTable } from "@/components/dashboard/data-table"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Pagination } from "@/components/dashboard/pagination"
import { useNavigate } from "react-router-dom"
import { NEXT_ACTIONS, STATUS_LABEL, STATUS_TONE } from "@/features/reservation/constants"
import { useReservations, useUpdateReservationStatus } from "@/features/reservation/hooks"
import { SeatTableDialog } from "@/features/reservation/components/seat-table-dialog"
export default function ReservationsPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  // Default view: bookings from today onward, nearest first.
  const [fromDate, setFromDate] = useState(dayjs().format("YYYY-MM-DD"))
  const [toDate, setToDate] = useState("")
  const [status, setStatus] = useState("")
  const { data, isLoading, isError, error } = useReservations({
    page,
    size: 10,
    sort: "reservationTime,asc",
    from: fromDate ? `${fromDate}T00:00:00` : undefined,
    // `to` is exclusive on the API, so send the start of the day after the chosen end date.
    to: toDate ? dayjs(toDate).add(1, "day").format("YYYY-MM-DDT00:00:00") : undefined,
    statuses: status || undefined,
  })
  const changeFilter = (setter) => (value) => {
    setter(value)
    setPage(0)
  }
  const hasFilter = fromDate || toDate || status
  const updateStatus = useUpdateReservationStatus()
  const [seating, setSeating] = useState(null)
  const columns = [
    { key: "reservationCode", header: "Mã", className: "font-medium" },
    { key: "contactName", header: "Họ và tên" },
    { key: "contactPhone", header: "Số điện thoại" },
    {
      key: "reservationTime",
      header: "Thời gian",
      cell: (r) => dayjs(r.reservationTime).format("HH:mm · DD/MM/YYYY"),
    },
    { key: "partySize", header: "Số khách", align: "right" },
    { key: "tableName", header: "Bàn", cell: (r) => r.tableName ?? "—" },
    {
      key: "reservationStatus",
      header: "Trạng thái",
      cell: (r) => (
        <StatusBadge tone={STATUS_TONE[r.reservationStatus]}>
          {STATUS_LABEL[r.reservationStatus] ?? r.reservationStatus}
        </StatusBadge>
      ),
    },
    {
      key: "actions",
      header: "Thao tác",
      cell: (r) => (
        <div className="flex flex-wrap gap-2">
          {(NEXT_ACTIONS[r.reservationStatus] ?? []).map((a) => (
            <Button
              key={a.status}
              size="sm"
              variant={a.status === "CANCELLED" ? "outline" : "default"}
              disabled={updateStatus.isPending}
              onClick={() =>
                a.status === "ARRIVED"
                ? setSeating(r)
                : updateStatus.mutate({ id: r.id, status: a.status })
}
            >
              {a.label}
            </Button>
          ))}
        </div>
      ),
    },
  ]

  return (
    <main className="space-y-6 p-4 lg:p-8">
      <PageHeader
        title="Đặt bàn"
        description="Theo dõi và xác nhận các yêu cầu đặt bàn của khách"
        actions={<Button onClick={() => navigate("/admin/reservations/new")}>Tạo đặt bàn</Button>}

      />

      <Panel
        title="Danh sách đặt bàn"
        description={data ? `${data.totalElements} yêu cầu` : undefined}
      >
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-xs text-muted-foreground">
            Từ ngày
            <Input
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => changeFilter(setFromDate)(e.target.value)}
              className="w-[160px]"
            />
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            Đến ngày
            <Input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => changeFilter(setToDate)(e.target.value)}
              className="w-[160px]"
            />
          </label>
          <Select
            aria-label="Lọc theo trạng thái"
            value={status}
            onChange={(e) => changeFilter(setStatus)(e.target.value)}
            className="w-[180px]"
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          {hasFilter && (
            <Button
              variant="outline"
              onClick={() => {
                setFromDate("")
                setToDate("")
                setStatus("")
                setPage(0)
              }}
            >
              Xóa lọc
            </Button>
          )}
        </div>
        {isLoading && (
          <p className="py-6 text-center text-xs text-muted-foreground">Đang tải...</p>
        )}
        {isError && (
          <p role="alert" className="py-6 text-center text-xs text-destructive">
            {error.message}
          </p>
        )}
        {data && (
          <>
            <DataTable
              columns={columns}
              rows={data.content}
              getRowKey={(r) => r.id}
              empty="Không có yêu cầu đặt bàn nào trong khoảng này"
            />
            <Pagination
              page={data.number}
              totalPages={data.totalPages}
              totalItems={data.totalElements}
              unit="đơn"
              isFirst={data.first}
              isLast={data.last}
              onPrev={() => setPage((p) => p - 1)}
              onNext={() => setPage((p) => p + 1)}
            />
          </>
        )}
      </Panel>
      {seating && (
        <SeatTableDialog
          key={seating.id}
          reservation={seating}
          pending={updateStatus.isPending}
          onClose={() => setSeating(null)}
          onConfirm={(tableId) =>
            updateStatus.mutate(
              { id: seating.id, status: "ARRIVED", tableId },
              { onSuccess: () => setSeating(null) }
            )
          }
        />
      )}

    </main>
  )
}