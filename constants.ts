import { ImportTemplate } from './types';

export const IMPORT_TEMPLATES: ImportTemplate[] = [
  {
    id: 'customers',
    name: 'Customer Roster',
    description: 'Import boat owners, tenants, and transient customers.',
    icon: '👤',
    columns: [
      { key: 'firstName', label: 'First Name', description: 'Customer first name', validation: { required: true } },
      { key: 'lastName', label: 'Last Name', description: 'Customer last name', validation: { required: true } },
      { key: 'email', label: 'Email Address', description: 'Primary contact email', validation: { type: 'email' } },
      { key: 'phone', label: 'Phone Number', description: 'Primary phone number formatted as (XXX) XXX-XXXX', validation: { type: 'phone' } },
      { key: 'address', label: 'Street Address', description: 'Mailing street address' },
      { key: 'city', label: 'City', description: 'City' },
      { key: 'state', label: 'State', description: 'Two letter state code', validation: { pattern: '^[A-Z]{2}$', customMessage: 'Must be 2 uppercase letters' } },
      { key: 'zip', label: 'Zip Code', description: 'Postal code' },
      { key: 'notes', label: 'Notes', description: 'Any extra comments from the old system' },
    ]
  },
  {
    id: 'boats',
    name: 'Vessel Database',
    description: 'Migrate boat details including dimensions and registration.',
    icon: '🚤',
    columns: [
      { key: 'boatName', label: 'Boat Name', description: 'Name of the vessel', validation: { required: true } },
      { key: 'ownerName', label: 'Owner Name', description: 'Full name of the owner', validation: { required: true } },
      { key: 'make', label: 'Make', description: 'Manufacturer of the boat' },
      { key: 'model', label: 'Model', description: 'Model of the boat' },
      { key: 'length', label: 'LOA (ft)', description: 'Length Overall in feet', validation: { type: 'number', min: 0 } },
      { key: 'beam', label: 'Beam (ft)', description: 'Beam width in feet', validation: { type: 'number', min: 0 } },
      { key: 'draft', label: 'Draft (ft)', description: 'Draft depth in feet', validation: { type: 'number', min: 0 } },
      { key: 'registration', label: 'Registration #', description: 'State registration or Coast Guard documentation number' },
      { key: 'insuranceExpiry', label: 'Ins. Expiry', description: 'Date of insurance expiration (YYYY-MM-DD)', validation: { type: 'date' } },
    ]
  },
  {
    id: 'slips',
    name: 'Slip/Berth Assignments',
    description: 'Map physical slips, docks, and current assignments.',
    icon: '⚓',
    columns: [
      { key: 'dockName', label: 'Dock/Pier', description: 'Name or letter of the dock', validation: { required: true } },
      { key: 'slipNumber', label: 'Slip #', description: 'Slip identifier', validation: { required: true } },
      { key: 'length', label: 'Slip Length', description: 'Length of the slip in feet', validation: { type: 'number' } },
      { key: 'width', label: 'Slip Width', description: 'Width of the slip in feet', validation: { type: 'number' } },
      { key: 'type', label: 'Type', description: 'Type of slip (e.g., Wet, Dry, Mooring)' },
      { key: 'currentTenant', label: 'Current Tenant', description: 'Name of customer currently assigned' },
      { key: 'monthlyRate', label: 'Monthly Rate', description: 'Current billing rate', validation: { type: 'number' } },
      { key: 'meteredElectric', label: 'Metered Electric', description: 'Yes/No if electric is metered', validation: { type: 'boolean' } },
    ]
  }
];
