"use client"


export function PurchaseOrdersView() {
    return (
        <div className="flex flex-col items-center justify-center h-[400px] border border-dashed rounded-md bg-muted/20">
            <h3 className="text-lg font-semibold">No Pending Orders</h3>
            <p className="text-muted-foreground mb-4">You have no active purchase orders.</p>
            {/* Create button is in the main header */}
        </div>
    )
}
