const vehicleTypes = [
  { id: 1, name: 'Bike' },
  { id: 2, name: 'Car' },
  { id: 3, name: 'SUV' },
  { id: 4, name: 'Cab' },
  { id: 5, name: 'EV' }
];

const accessCategories = [
  { id: 1, name: 'General' },
  { id: 2, name: 'Cosplayer' },
  { id: 3, name: 'Exhibitor' },
  { id: 4, name: 'VIP' },
  { id: 5, name: 'Staff' },
  { id: 6, name: 'EV Charging' }
];

const parkingZones = [
  { id: 1, name: 'North Wing', level: 1 },
  { id: 2, name: 'South Wing', level: 1 },
  { id: 3, name: 'East Tower', level: 2 },
  { id: 4, name: 'West Tower', level: 3 }
];

const parkingSpotCategories = [
  { id: 1, name: 'General' },
  { id: 2, name: 'Reserved' },
  { id: 3, name: 'EV Charging' },
  { id: 4, name: 'VIP' },
  { id: 5, name: 'Exhibitor' },
  { id: 6, name: 'Staff' },
  { id: 7, name: 'Cosplayer' }
];

const parkingSpots = [
  { id: 1, code: 'N1', zoneId: 1, reservedFor: [2, 7], isEv: false, status: 'available' },
  { id: 2, code: 'N2', zoneId: 1, reservedFor: [5], isEv: false, status: 'available' },
  { id: 3, code: 'N3', zoneId: 1, reservedFor: [6], isEv: false, status: 'available' },
  { id: 4, code: 'S1', zoneId: 2, reservedFor: [3], isEv: false, status: 'available' },
  { id: 5, code: 'S2', zoneId: 2, reservedFor: [], isEv: false, status: 'available' },
  { id: 6, code: 'E1', zoneId: 3, reservedFor: [4], isEv: false, status: 'available' },
  { id: 7, code: 'E2', zoneId: 3, reservedFor: [], isEv: true, status: 'available' },
  { id: 8, code: 'W1', zoneId: 4, reservedFor: [6], isEv: false, status: 'available' },
  { id: 9, code: 'W2', zoneId: 4, reservedFor: [], isEv: true, status: 'available' }
];

const ratePlans = [
  { id: 1, vehicleTypeId: 1, categoryId: 1, hourlyRate: 20, dailyRate: 400 },
  { id: 2, vehicleTypeId: 2, categoryId: 1, hourlyRate: 40, dailyRate: 800 },
  { id: 3, vehicleTypeId: 2, categoryId: 4, hourlyRate: 0, dailyRate: 0 },
  { id: 4, vehicleTypeId: 5, categoryId: 3, hourlyRate: 30, dailyRate: 600 },
  { id: 5, vehicleTypeId: 3, categoryId: 1, hourlyRate: 60, dailyRate: 1200 },
  { id: 6, vehicleTypeId: 4, categoryId: 1, hourlyRate: 50, dailyRate: 1000 }
];

const vehicles = [];
const parkingSessions = [];
const tickets = [];
const payments = [];

const parkForm = document.getElementById('parkForm');
const vehicleTypeSelect = document.getElementById('vehicleType');
const accessCategorySelect = document.getElementById('accessCategory');
const parkMessage = document.getElementById('parkMessage');
const spotTableBody = document.querySelector('#spotTable tbody');
const currentTableBody = document.querySelector('#currentTable tbody');
const sessionTableBody = document.querySelector('#sessionTable tbody');

function renderSelectOptions() {
  vehicleTypeSelect.innerHTML = vehicleTypes
    .map(type => `<option value="${type.id}">${type.name}</option>`)
    .join('');
  accessCategorySelect.innerHTML = accessCategories
    .map(cat => `<option value="${cat.id}">${cat.name}</option>`)
    .join('');
}

function renderSpots() {
  spotTableBody.innerHTML = parkingSpots
    .map(spot => {
      const zone = parkingZones.find(z => z.id === spot.zoneId);
      return `
      <tr>
        <td>${spot.code}</td>
        <td>${zone.name}</td>
        <td>${zone.level}</td>
        <td>${spot.reservedFor.length ? accessCategories.filter(cat => spot.reservedFor.includes(cat.id)).map(c => c.name).join(', ') : 'General'}</td>
        <td>${spot.isEv ? 'Yes' : 'No'}</td>
        <td class="${spot.status === 'available' ? 'status-available' : 'status-occupied'}">${spot.status}</td>
      </tr>`;
    })
    .join('');
}

function renderCurrentSessions() {
  const activeSessions = parkingSessions.filter(session => session.exitTime === null);
  currentTableBody.innerHTML = activeSessions
    .map(session => {
      const vehicle = vehicles.find(v => v.id === session.vehicleId);
      const spot = parkingSpots.find(s => s.id === session.spotId);
      const access = accessCategories.find(cat => cat.id === session.accessCategoryId);
      const type = vehicleTypes.find(type => type.id === vehicle.vehicleTypeId);
      return `
      <tr>
        <td>${session.ticketNumber}</td>
        <td>${vehicle.licensePlate}</td>
        <td>${type.name}</td>
        <td>${access.name}</td>
        <td>${spot.code}</td>
        <td>${new Date(session.entryTime).toLocaleString()}</td>
        <td><button class="action-button" data-session="${session.id}">Exit Vehicle</button></td>
      </tr>`;
    })
    .join('');
}

function renderSessions() {
  sessionTableBody.innerHTML = parkingSessions
    .map(session => {
      const vehicle = vehicles.find(v => v.id === session.vehicleId);
      const spot = parkingSpots.find(s => s.id === session.spotId);
      const payment = payments.find(pay => pay.sessionId === session.id);
      return `
      <tr>
        <td>${session.id}</td>
        <td>${vehicle.licensePlate}</td>
        <td>${spot.code}</td>
        <td>${new Date(session.entryTime).toLocaleString()}</td>
        <td>${session.exitTime ? new Date(session.exitTime).toLocaleString() : '-'}</td>
        <td>${session.parkingFee != null ? `₹${session.parkingFee.toFixed(2)}` : '-'}</td>
        <td>${payment ? payment.paymentStatus : 'Pending'}</td>
      </tr>`;
    })
    .join('');
}

function getRatePlan(vehicleTypeId, spotCategoryId) {
  return ratePlans.find(plan => plan.vehicleTypeId === vehicleTypeId && plan.categoryId === spotCategoryId)
    || ratePlans.find(plan => plan.vehicleTypeId === vehicleTypeId && plan.categoryId === 1);
}

function calculateParkingFee(entryTime, exitTime, ratePlan) {
  const hours = Math.max(1, Math.ceil((exitTime - entryTime) / (1000 * 60 * 60)));
  const days = Math.ceil(hours / 24);
  const dailyFee = days * ratePlan.dailyRate;
  const hourlyFee = hours * ratePlan.hourlyRate;
  return Math.min(dailyFee, hourlyFee);
}

function findAvailableSpot(vehicleTypeId, accessCategoryId, isEv) {
  const eligibleSpots = parkingSpots.filter(spot => spot.status === 'available');
  const reservedSpot = eligibleSpots.find(spot => spot.reservedFor.includes(accessCategoryId) && (!isEv || spot.isEv));
  if (reservedSpot) return reservedSpot;
  return eligibleSpots.find(spot => !spot.reservedFor.length && (!isEv || spot.isEv));
}

function getSpotCategoryId(accessCategoryId) {
  switch (accessCategoryId) {
    case 2: return 7;
    case 3: return 5;
    case 4: return 4;
    case 5: return 6;
    case 6: return 3;
    default: return 1;
  }
}

function createOrFindVehicle(data) {
  let vehicle = vehicles.find(v => v.licensePlate.toLowerCase() === data.licensePlate.toLowerCase());
  if (!vehicle) {
    vehicle = { id: vehicles.length + 1, ...data };
    vehicles.push(vehicle);
  } else {
    vehicle.make = data.make;
    vehicle.model = data.model;
    vehicle.color = data.color;
    vehicle.vehicleTypeId = data.vehicleTypeId;
    vehicle.isEv = data.isEv;
  }
  return vehicle;
}

function parkVehicle(event) {
  event.preventDefault();
  const licensePlate = document.getElementById('licensePlate').value.trim();
  const make = document.getElementById('make').value.trim();
  const model = document.getElementById('model').value.trim();
  const color = document.getElementById('color').value.trim();
  const vehicleTypeId = Number(vehicleTypeSelect.value);
  const accessCategoryId = Number(accessCategorySelect.value);
  const isEv = document.getElementById('isEv').checked;

  if (!licensePlate) return;

  const spot = findAvailableSpot(vehicleTypeId, accessCategoryId, isEv);
  if (!spot) {
    parkMessage.textContent = 'No available parking spot matches the requested category or EV requirement.';
    parkMessage.className = 'message error';
    return;
  }

  const vehicle = createOrFindVehicle({ licensePlate, make, model, color, vehicleTypeId, isEv });
  const spotCategoryId = getSpotCategoryId(accessCategoryId);
  const ratePlan = getRatePlan(vehicleTypeId, spotCategoryId);
  const ticketNumber = `TICK-${Date.now()}`;
  const sessionId = parkingSessions.length + 1;
  const ticketId = tickets.length + 1;
  const entryTime = new Date();

  parkingSessions.push({
    id: sessionId,
    vehicleId: vehicle.id,
    spotId: spot.id,
    accessCategoryId,
    ratePlanId: ratePlan.id,
    ticketId,
    ticketNumber,
    entryTime: entryTime.toISOString(),
    exitTime: null,
    parkingFee: null,
    status: 'active'
  });

  tickets.push({
    id: ticketId,
    ticketNumber,
    sessionId,
    issuedAt: entryTime.toISOString(),
    validFrom: entryTime.toISOString(),
    validUntil: new Date(entryTime.getTime() + 1000 * 60 * 60 * 24).toISOString(),
    issuedBy: 'Gate System'
  });

  spot.status = 'occupied';

  parkMessage.textContent = `Booked spot ${spot.code} for ${licensePlate}. Ticket: ${ticketNumber}`;
  parkMessage.className = 'message success';
  renderSpots();
  renderCurrentSessions();
  renderSessions();
  parkForm.reset();
}

function exitVehicle(sessionId) {
  const session = parkingSessions.find(item => item.id === sessionId);
  if (!session || session.exitTime) return;
  const now = new Date();
  const ratePlan = ratePlans.find(plan => plan.id === session.ratePlanId);
  const entryTime = new Date(session.entryTime);
  const fee = calculateParkingFee(entryTime, now, ratePlan);

  session.exitTime = now.toISOString();
  session.parkingFee = fee;
  session.status = 'completed';

  const paymentId = payments.length + 1;
  payments.push({
    id: paymentId,
    sessionId: session.id,
    amount: fee,
    paymentMethod: 'Card',
    paymentStatus: 'Paid',
    paidAt: now.toISOString(),
    transactionReference: `TXN-${Date.now()}`,
    receiptNumber: `RCT-${Math.floor(Math.random() * 100000)}`
  });

  const spot = parkingSpots.find(s => s.id === session.spotId);
  spot.status = 'available';

  renderSpots();
  renderCurrentSessions();
  renderSessions();
}

function handleCurrentActions(event) {
  const button = event.target.closest('button[data-session]');
  if (!button) return;
  const sessionId = Number(button.dataset.session);
  exitVehicle(sessionId);
}

renderSelectOptions();
renderSpots();
renderCurrentSessions();
renderSessions();
parkForm.addEventListener('submit', parkVehicle);
currentTableBody.addEventListener('click', handleCurrentActions);
