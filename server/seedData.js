export function createEmptyData() {
  return {
    settings: {
      societyName: 'My Building / Housing Society',
      tagline: 'Talegaon Dabhade, Pune - 410507',
      registrationNo: '',
      totalWings: '',
      upiId: 'society@upi',
      bankName: '',
      openingBankBalance: 0,
      defaultMaintenanceRate: 2000,
      defaultSinkingFund: 300,
      waterChargePerUnit: 250,
      lateFeePerMonth: 150,
      secretaryName: '',
      secretaryPhone: '',
      treasurerName: ''
    },
    units: [],
    maintenanceBills: [],
    expenses: [],
    lightBills: [],
    monthlyTrend: [],
    tickets: [],
    vendors: [],
    staff: [],
    gateLogs: [],
    notices: [],
    polls: [],
    bookings: [],
    documents: []
  };
}

export function createSeedData() {
  return {
    settings: {
      societyName: 'Sahyadri Crest Co-op Housing Society',
      tagline: 'Varale-Katvi Road, Talegaon Dabhade, Pune - 410507',
      registrationNo: 'PNA/MAV/HSG/(TC)/14829/2023',
      totalWings: 'A & B Wings (24 Units)',
      upiId: 'sahyadricrest.chs@icici',
      bankName: 'Bank of Maharashtra — Talegaon Station Branch',
      openingBankBalance: 418500,
      defaultMaintenanceRate: 2200,
      defaultSinkingFund: 300,
      waterChargePerUnit: 250,
      lateFeePerMonth: 150,
      secretaryName: 'Rajesh Kulkarni',
      secretaryPhone: '+91 98230 00000',
      treasurerName: 'Sneha Deshmukh'
    },
    units: [
      { id: 'u1', flatNo: 'A-101', wing: 'A', type: '2 BHK', areaSqFt: 980, occupancy: 'Owner', residentName: 'Rajesh Kulkarni', phone: '9823011101', email: 'rajesh.k@example.in', parkingSlot: 'P-A1 (4W + 2W)', members: 4, monthlyBase: 2200 },
      { id: 'u2', flatNo: 'A-102', wing: 'A', type: '2 BHK', areaSqFt: 980, occupancy: 'Tenant', residentName: 'Amit & Priya Joshi', phone: '9823011102', email: 'amit.j@example.in', parkingSlot: 'P-A2 (4W)', members: 3, monthlyBase: 2200 },
      { id: 'u3', flatNo: 'A-201', wing: 'A', type: '1 BHK', areaSqFt: 650, occupancy: 'Owner', residentName: 'Sunita Patil', phone: '9823011103', email: 'sunita.p@example.in', parkingSlot: 'P-A3 (2W)', members: 2, monthlyBase: 1700 },
      { id: 'u4', flatNo: 'A-202', wing: 'A', type: '2 BHK', areaSqFt: 1010, occupancy: 'Owner', residentName: 'Sneha Deshmukh', phone: '9823011104', email: 'sneha.d@example.in', parkingSlot: 'P-A4 (4W + 2W)', members: 4, monthlyBase: 2200 },
      { id: 'u5', flatNo: 'A-301', wing: 'A', type: '2 BHK', areaSqFt: 980, occupancy: 'Tenant', residentName: 'Rohan Shinde', phone: '9823011105', email: 'rohan.s@example.in', parkingSlot: 'P-A5 (2W)', members: 2, monthlyBase: 2200 },
      { id: 'u6', flatNo: 'A-302', wing: 'A', type: '3 BHK', areaSqFt: 1320, occupancy: 'Owner', residentName: 'Vikram Pawar', phone: '9823011106', email: 'vikram.p@example.in', parkingSlot: 'P-A6 (4W + 2W)', members: 5, monthlyBase: 2800 },
      { id: 'u7', flatNo: 'B-101', wing: 'B', type: '2 BHK', areaSqFt: 990, occupancy: 'Owner', residentName: 'Meera Nair', phone: '9823011201', email: 'meera.n@example.in', parkingSlot: 'P-B1 (4W)', members: 3, monthlyBase: 2200 },
      { id: 'u8', flatNo: 'B-102', wing: 'B', type: '1 BHK', areaSqFt: 660, occupancy: 'Vacant', residentName: 'Owner: K. Bhosale', phone: '9823011202', email: 'bhosale.k@example.in', parkingSlot: 'P-B2 (2W)', members: 0, monthlyBase: 1700 },
      { id: 'u9', flatNo: 'B-201', wing: 'B', type: '2 BHK', areaSqFt: 990, occupancy: 'Owner', residentName: 'Prashant Jadhav', phone: '9823011203', email: 'prashant.j@example.in', parkingSlot: 'P-B3 (4W)', members: 4, monthlyBase: 2200 },
      { id: 'u10', flatNo: 'B-202', wing: 'B', type: '2 BHK', areaSqFt: 1010, occupancy: 'Tenant', residentName: 'Neha & Omkar More', phone: '9823011204', email: 'neha.m@example.in', parkingSlot: 'P-B4 (4W + 2W)', members: 3, monthlyBase: 2200 }
    ],
    maintenanceBills: [
      { id: 'b1', unitId: 'u1', flatNo: 'A-101', residentName: 'Rajesh Kulkarni', month: '2026-11', maintenance: 2200, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 2750, status: 'Paid', paidAt: '2026-11-04', paymentMode: 'UPI-QR', transactionRef: '630911240112' },
      { id: 'b2', unitId: 'u2', flatNo: 'A-102', residentName: 'Amit & Priya Joshi', month: '2026-11', maintenance: 2200, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 2750, status: 'Paid', paidAt: '2026-11-06', paymentMode: 'UPI-QR', transactionRef: '631144892014' },
      { id: 'b3', unitId: 'u3', flatNo: 'A-201', residentName: 'Sunita Patil', month: '2026-11', maintenance: 1700, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 2250, status: 'Pending', paidAt: null, paymentMode: null, transactionRef: null },
      { id: 'b4', unitId: 'u4', flatNo: 'A-202', residentName: 'Sneha Deshmukh', month: '2026-11', maintenance: 2200, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 2750, status: 'Paid', paidAt: '2026-11-03', paymentMode: 'NEFT', transactionRef: 'NEFT-BOM88312' },
      { id: 'b5', unitId: 'u5', flatNo: 'A-301', residentName: 'Rohan Shinde', month: '2026-11', maintenance: 2200, sinkingFund: 300, waterCharge: 250, penalty: 150, total: 2900, status: 'Overdue', paidAt: null, paymentMode: null, transactionRef: null },
      { id: 'b6', unitId: 'u6', flatNo: 'A-302', residentName: 'Vikram Pawar', month: '2026-11', maintenance: 2800, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 3350, status: 'Paid', paidAt: '2026-11-05', paymentMode: 'UPI-QR', transactionRef: '631029384109' },
      { id: 'b7', unitId: 'u7', flatNo: 'B-101', residentName: 'Meera Nair', month: '2026-11', maintenance: 2200, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 2750, status: 'Paid', paidAt: '2026-11-08', paymentMode: 'UPI-QR', transactionRef: '631490211298' },
      { id: 'b8', unitId: 'u8', flatNo: 'B-102', residentName: 'Owner: K. Bhosale', month: '2026-11', maintenance: 1700, sinkingFund: 300, waterCharge: 0, penalty: 150, total: 2150, status: 'Overdue', paidAt: null, paymentMode: null, transactionRef: null },
      { id: 'b9', unitId: 'u9', flatNo: 'B-201', residentName: 'Prashant Jadhav', month: '2026-11', maintenance: 2200, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 2750, status: 'Pending', paidAt: null, paymentMode: null, transactionRef: null },
      { id: 'b10', unitId: 'u10', flatNo: 'B-202', residentName: 'Neha & Omkar More', month: '2026-11', maintenance: 2200, sinkingFund: 300, waterCharge: 250, penalty: 0, total: 2750, status: 'Paid', paidAt: '2026-11-09', paymentMode: 'UPI-QR', transactionRef: '631500918233' }
    ],
    expenses: [
      { id: 'e1', date: '2026-11-02', category: 'Electricity (MSEDCL)', title: 'Common Area, Lift & Borewell MSEB Bill', vendor: 'MSEDCL Talegaon', amount: 8450, paymentMode: 'NEFT', receiptNo: 'MSEB-NOV-441', notes: 'Paid before due date with ₹120 prompt discount' },
      { id: 'e2', date: '2026-11-05', category: 'Security & Staff', title: 'Day & Night Security Guard Salary (2 Guards)', vendor: 'Maval Suraksha Services', amount: 24000, paymentMode: 'NEFT', receiptNo: 'INV-2026-118', notes: 'October duty cycle payout' },
      { id: 'e3', date: '2026-11-08', category: 'Water Tanker', title: '4x 10,000L Drinking & Bore Tankers', vendor: 'Sahyadri Water Suppliers, Varale', amount: 4800, paymentMode: 'UPI', receiptNo: 'TNK-892', notes: '₹1,200 per tanker during municipal line shutdown' },
      { id: 'e4', date: '2026-11-12', category: 'Housekeeping', title: 'Staircase Cleaning, Sweeping & Garbage Collection', vendor: 'Swachh Talegaon Crew', amount: 7500, paymentMode: 'UPI', receiptNo: 'HK-1102', notes: 'Includes phenyl & garbage bags' },
      { id: 'e5', date: '2026-11-16', category: 'Lift & DG AMC', title: 'Wing A & B Kone Lift Quarterly Servicing', vendor: 'Apex Elevators Pune', amount: 6500, paymentMode: 'Cheque', receiptNo: 'AMC-Q4-77', notes: 'Replaced door sensor relay in Wing B' },
      { id: 'e6', date: '2026-11-19', category: 'Repairs & Plumbing', title: 'Overhead Tank Float Valve & Terrace Waterproof Seal', vendor: 'Ganesh Plumbing Works', amount: 2350, paymentMode: 'Cash', receiptNo: 'GPW-309', notes: 'Emergency Sunday repair' }
    ],
    lightBills: [
      {
        id: 'lb1',
        consumerNo: '170010928374',
        buCode: '4654',
        meterLabel: 'Common Corridor & Lift (Wing A & B)',
        billingMonth: '2026-11',
        unitsConsumed: 612,
        dueDate: '2026-12-02',
        amount: 6840,
        status: 'Unpaid',
        paidAt: null,
        transactionRef: null,
        source: 'Manual / Sample'
      },
      {
        id: 'lb2',
        consumerNo: '170010928401',
        buCode: '4654',
        meterLabel: 'Borewell & Water Pump Meter',
        billingMonth: '2026-11',
        unitsConsumed: 215,
        dueDate: '2026-11-28',
        amount: 2490,
        status: 'Paid',
        paidAt: '2026-11-18',
        transactionRef: 'BBPS-99102837',
        source: 'Manual / Sample'
      }
    ],
    monthlyTrend: [
      { month: 'Jun', income: 54000, expense: 41200 },
      { month: 'Jul', income: 56500, expense: 46800 },
      { month: 'Aug', income: 55000, expense: 43500 },
      { month: 'Sep', income: 58000, expense: 49200 },
      { month: 'Oct', income: 57200, expense: 47900 },
      { month: 'Nov', income: 61500, expense: 53600 }
    ],
    tickets: [
      { id: 't1', flatNo: 'A-202', category: 'Plumbing', title: 'Common shaft pipe dripping near 2nd floor duct', description: 'Steady water drip spotted outside A-202 kitchen duct wall since morning.', priority: 'Urgent', status: 'In Progress', assignedVendor: 'Ganesh Plumbing Works', createdAt: '2026-11-22' },
      { id: 't2', flatNo: 'B-101', category: 'Electrical', title: 'Stilt parking LED tube flickering near P-B1', description: 'Sensor light keeps blinking at night, making parking dim.', priority: 'Medium', status: 'Open', assignedVendor: 'Unassigned', createdAt: '2026-11-23' },
      { id: 't3', flatNo: 'A-101', category: 'Lift', title: 'Wing A lift fan making rattling noise', description: 'Cabin fan vibrates when going above 2nd floor.', priority: 'Low', status: 'Resolved', assignedVendor: 'Apex Elevators Pune', createdAt: '2026-11-15' }
    ],
    vendors: [
      { id: 'v1', name: 'Apex Elevators Pune', service: 'Lift AMC & Emergency', phone: '9822044551', contractType: 'Annual AMC', monthlyOrAnnualCost: 26000, expiryDate: '2026-12-15', status: 'Expiring Soon' },
      { id: 'v2', name: 'Sahyadri Water Suppliers', service: 'Water Tankers (Varale)', phone: '9765011223', contractType: 'On-Demand', monthlyOrAnnualCost: 1200, expiryDate: '2027-06-30', status: 'Active' },
      { id: 'v3', name: 'Ganesh Plumbing Works', service: 'Plumbing & Overhead Tank', phone: '9850122334', contractType: 'Per-Visit', monthlyOrAnnualCost: 500, expiryDate: '2027-03-31', status: 'Active' }
    ],
    staff: [
      { id: 's1', name: 'Ramesh Pawar', role: 'Day Security Guard', shift: '7 AM – 7 PM', phone: '9811223301', salary: 12000, salaryStatus: 'Paid', attendanceDays: 24 },
      { id: 's2', name: 'Suresh Jadhav', role: 'Night Security Guard', shift: '7 PM – 7 AM', phone: '9811223302', salary: 12000, salaryStatus: 'Paid', attendanceDays: 24 },
      { id: 's3', name: 'Kavita Kamble', role: 'Housekeeping & Cleaning', shift: '8 AM – 1 PM', phone: '9811223303', salary: 7500, salaryStatus: 'Due', attendanceDays: 23 }
    ],
    gateLogs: [
      { id: 'g1', type: 'Water Tanker', name: 'Sahyadri Tanker MH-14-HG-4421', flatNo: 'Society Tank', purpose: '10,000L Drinking Water', timeIn: '08:20 AM', timeOut: '08:55 AM', status: 'Exited' },
      { id: 'g2', type: 'Technician', name: 'Ganesh Plumber', flatNo: 'A-202', purpose: 'Duct Pipe Inspection', timeIn: '04:10 PM', timeOut: null, status: 'Inside' }
    ],
    notices: [
      { id: 'n1', title: 'Overhead & Underground Water Tank Cleaning', category: 'Maintenance', date: '2026-11-23', postedBy: 'Committee', pinned: true, body: 'Both Wing A & B overhead tanks will be cleaned this Sunday from 10:00 AM to 2:00 PM. Please store water in advance.' }
    ],
    polls: [
      {
        id: 'p1',
        question: 'Should the society install 2 shared EV two-wheeler charging points in basement parking?',
        closesOn: '2026-11-30',
        totalVoters: 10,
        options: [
          { id: 'o1', label: 'Yes — pay-per-use meter basis', votes: 6 },
          { id: 'o2', label: 'Wait until next AGM', votes: 2 },
          { id: 'o3', label: 'No, not needed right now', votes: 1 }
        ]
      }
    ],
    bookings: [
      { id: 'bk1', amenity: 'Terrace / Community Hall', flatNo: 'A-302', bookedBy: 'Vikram Pawar', date: '2026-11-29', slot: 'Evening (5 PM – 10 PM)', purpose: 'Family Birthday Dinner', status: 'Confirmed' }
    ],
    documents: [
      { id: 'd1', title: 'Society Registration Certificate (Maharashtra Co-op Act)', category: 'Legal', updatedAt: '2023-08-14', fileSize: '1.4 MB', refCode: 'REG-14829.pdf' },
      { id: 'd2', title: 'FY 2025-26 Audited Income & Expenditure Statement', category: 'Audit', updatedAt: '2026-07-22', fileSize: '2.1 MB', refCode: 'AUDIT-FY2526.pdf' }
    ]
  };
}
