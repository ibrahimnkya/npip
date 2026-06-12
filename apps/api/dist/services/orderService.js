"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const db_1 = require("@tiips/db");
const invoiceService_1 = require("./invoiceService");
class OrderService {
    /**
     * Create a new order and automatically generate invoice
     */
    static async createOrder(input) {
        // Get policy to calculate invoice
        const policy = await db_1.prisma.insurancePolicy.findUnique({
            where: { id: input.policyId },
        });
        if (!policy) {
            throw new Error("Insurance policy not found");
        }
        if (!policy.isActive) {
            throw new Error("Insurance policy is not active");
        }
        // Create order
        const order = await db_1.prisma.order.create({
            data: {
                userId: input.userId,
                policyId: input.policyId,
                status: "PENDING",
                proposerCapacity: input.capacity,
                incoterm: input.incoterm,
                cargoDescription: input.cargoDescription,
                cargoNature: input.cargoNature,
                packagingMethod: input.packagingMethod,
                totalWeight: input.totalWeight,
                originPort: input.originPort,
                destinationPort: input.destinationPort,
                transportMode: input.transportMode,
                dispatchDate: input.dispatchDate,
                transShipment: input.transShipment,
                transShipmentNote: input.transShipmentNote,
                vesselName: input.vesselName,
                carrierName: input.carrierName,
                invoiceValue: input.invoiceValue,
                currency: input.currency,
                valuationBasis: input.valuationBasis,
                sumInsured: input.sumInsured,
                storageRequired: input.storageRequired,
                storageLocation: input.storageDetails,
                claimsHistory: input.claimsHistory,
                claimsDetails: input.claimsDetails,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
                policy: true,
            },
        });
        // Automatically create invoice
        const { invoice, calculation } = await invoiceService_1.InvoiceService.createInvoice({
            orderId: order.id,
            sumInsured: input.sumInsured,
            policyRate: policy.rate,
        });
        return {
            order,
            invoice,
            calculation,
        };
    }
    /**
     * Get order by ID
     */
    static async getOrderById(orderId) {
        return await db_1.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                        phone: true,
                    },
                },
                policy: true,
                invoice: {
                    include: {
                        payments: true,
                    },
                },
            },
        });
    }
    /**
     * Get all orders for a user
     */
    static async getUserOrders(userId) {
        return await db_1.prisma.order.findMany({
            where: { userId },
            include: {
                policy: true,
                invoice: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }
    /**
     * Get all orders (admin only)
     */
    static async getAllOrders() {
        return await db_1.prisma.order.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
                policy: true,
                invoice: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
    }
    /**
     * Update order status (admin only)
     */
    static async updateOrderStatus(orderId, status) {
        return await db_1.prisma.order.update({
            where: { id: orderId },
            data: { status },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        fullName: true,
                    },
                },
                policy: true,
                invoice: true,
            },
        });
    }
}
exports.OrderService = OrderService;
