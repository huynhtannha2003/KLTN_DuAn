import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table } from 'reactstrap';
import LoadingOverlay from 'react-loading-overlay';
import { BounceLoader } from 'react-spinners';
import moment from 'moment';
import { getRevenueByDateRange, getInvoiceById, getAllBooking, getBookingById, getPatientInvoices } from '../../../../../../services/userService';
import { formatCurrency } from '../../../../../../utils/formatCurrency';
import { LANGUAGES } from '../../../../../../utils';

const WeeklyRevenueDetailsModal = ({ isOpen, toggle, language, date }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [details, setDetails] = useState([]);
  // wrapper to set details with deduplication
  const dedupeDetails = (arr) => {
    if (!Array.isArray(arr)) return [];
    const map = new Map();
    for (const item of arr) {
      if (!item) continue;
      // prefer invoice id fields, then booking id
      const id = item.id || item.invoiceId || item.historyId || item.billId || item.code || item._id || null;
      const key = id ? String(id) : JSON.stringify(item);
      if (!map.has(key)) map.set(key, item);
    }
    return Array.from(map.values());
  };
  const setUniqueDetails = (arr) => setDetails(dedupeDetails(arr));
  const [source, setSource] = useState(''); // 'invoices' | 'bookings'
  const [invoiceMeta, setInvoiceMeta] = useState(null); // store invoice header info when viewing
  const [isInvoiceDetailOpen, setIsInvoiceDetailOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isOpen && date) fetchDetails();
  }, [isOpen, date]);

  const fetchDetails = async () => {
    setIsLoading(true);
    setDetails([]);
    setSource('');
    try {
      const startDate = moment(date).format('YYYY-MM-DD');
      const endDate = startDate;

  // Try revenue API for this single date
  const res = await getRevenueByDateRange(startDate, endDate);
      if (res && res.errCode === 0 && res.data) {
        // Case 1: API returns array where first element contains invoices
        if (Array.isArray(res.data) && res.data.length > 0) {
          const day = res.data[0];
          if (day && Array.isArray(day.invoices) && day.invoices.length > 0) {
            setUniqueDetails(day.invoices);
            setSource('invoices');
            return;
          }

            // Or the API might directly return an array of invoices
            const maybeInvoices = res.data.filter((it) => it && (it.invoiceId || it.id));
            // maybeInvoices found from revenue API
          if (maybeInvoices.length > 0) {
            setUniqueDetails(maybeInvoices);
            setSource('invoices');
            return;
          }
        }

        // Case 2: API returns an object with invoices property
        if (res.data.invoices && Array.isArray(res.data.invoices) && res.data.invoices.length > 0) {
          setUniqueDetails(res.data.invoices);
          setSource('invoices');
          return;
        }
      }

      // If no invoices returned for the date, fallback to bookings for that date
      try {
        const all = await getAllBooking();
        // debug
        // eslint-disable-next-line no-console
        console.debug('[WeeklyRevenueDetailsModal] getAllBooking response:', all);
        if (all && all.errCode === 0 && Array.isArray(all.data)) {
          // filter bookings by date (compare YYYY-MM-DD)
          const extractMomentFromBooking = (b) => {
            if (!b) return null;
            // common candidates
            const candidates = [
              b.date,
              b.createdAt,
              b.bookingDate,
              b.created_at,
              b.dateBooking,
              b.booking_date,
              b.dateValue,
              b.startDate,
              b.bookingTime,
              b.time,
              b.timeSlot,
              b.scheduleDate,
              b.day,
            ];

            // nested candidates
            if (b.timeTypeDataPatient) {
              candidates.push(b.timeTypeDataPatient.date);
              candidates.push(b.timeTypeDataPatient.value);
            }
            if (b.schedule) {
              candidates.push(b.schedule.date);
              candidates.push(b.schedule.start);
            }

            for (let val of candidates) {
              if (!val && val !== 0) continue;
              // if object with a date-like prop
              if (typeof val === 'object') {
                if (val.date) val = val.date;
                else if (val.value) val = val.value;
                else if (val.start) val = val.start;
                else continue;
              }

              // numeric timestamp (seconds or ms)
              if (typeof val === 'number') {
                  // if looks like seconds (10 digits) -> ms
                  const asMs = val.toString().length === 10 ? val * 1000 : val;
                  const m = moment(asMs);
                  if (m.isValid()) return m;
                }

                // string
                if (typeof val === 'string') {
                  // if string is pure digits (10 or 13 digits), treat as timestamp
                  if (/^\d{10}$/.test(val)) {
                    const asMs = Number(val) * 1000;
                    const m0 = moment(asMs);
                    if (m0.isValid()) return m0;
                  }
                  if (/^\d{13}$/.test(val)) {
                    const asMs = Number(val);
                    const m0 = moment(asMs);
                    if (m0.isValid()) return m0;
                  }

                  const m = moment(val);
                  if (m.isValid()) return m;
                  // try parse as number-in-string
                  const n = Number(val);
                  if (!Number.isNaN(n)) {
                    const asMs = val.length === 10 ? n * 1000 : n;
                    const m2 = moment(asMs);
                    if (m2.isValid()) return m2;
                  }
                }
            }
            return null;
          };

          // debug: show a sample booking to inspect its fields
          // eslint-disable-next-line no-console
          console.debug('[WeeklyRevenueDetailsModal] sample booking[0]:', all.data[0]);

          const targetMoment = moment.utc(startDate);
          const matched = all.data.filter((b) => {
            const m = extractMomentFromBooking(b);
            if (m && m.isValid()) {
              // use UTC normalized YYYY-MM-DD to avoid timezone mismatches
              const a = moment.utc(m).format('YYYY-MM-DD');
              if (a === targetMoment.format('YYYY-MM-DD')) return true;
            }
            // fallback: also try createdAt matching (some bookings only have createdAt for date)
            const created = b.createdAt || b.created_at || null;
            if (created) {
              const mc = moment(created);
              if (mc.isValid() && moment.utc(mc).format('YYYY-MM-DD') === targetMoment.format('YYYY-MM-DD')) return true;
            }
            return false;
          });
          // debug matched bookings
          // eslint-disable-next-line no-console
          console.debug('[WeeklyRevenueDetailsModal] matched bookings for date', startDate, matched);
          if (matched.length > 0) {
            // If bookings include invoice ids, try to fetch invoice details for those ids
            const invoiceIds = Array.from(new Set(matched.map((b) => b.invoiceId).filter(Boolean)));
            // debug invoiceIds
            // eslint-disable-next-line no-console
            console.debug('[WeeklyRevenueDetailsModal] invoiceIds extracted from bookings:', invoiceIds);
            if (invoiceIds.length > 0) {
              try {
                const fetched = await Promise.all(
                  invoiceIds.map((id) => getInvoiceById(id).then((r) => {
                    // debug each invoice response
                    // eslint-disable-next-line no-console
                    console.debug('[WeeklyRevenueDetailsModal] getInvoiceById response for', id, r);
                    return (r && r.errCode === 0 ? r.data : null);
                  }).catch((err) => {
                    // eslint-disable-next-line no-console
                    console.error('[WeeklyRevenueDetailsModal] getInvoiceById failed for', id, err);
                    return null;
                  }))
                );
                const valid = fetched.filter(Boolean);
                // debug valid fetched invoices
                // eslint-disable-next-line no-console
                console.debug('[WeeklyRevenueDetailsModal] valid fetched invoices from invoiceIds:', valid);
                if (valid.length > 0) {
                  setUniqueDetails(valid);
                  setSource('invoices');
                  return;
                }
              } catch (err) {
                // proceed to show bookings if invoice fetch fails
                console.error('Error fetching invoices for bookings', err);
              }
            }

            // If no invoiceIds were present on bookings, try fetching booking details for a few items
            if (invoiceIds.length === 0) {
              // limit extra detail calls to avoid overload
              const limit = 5;
              const sample = matched.slice(0, limit);
              // eslint-disable-next-line no-console
              console.debug('[WeeklyRevenueDetailsModal] trying getBookingById fallback for sample bookings', sample.map(s => s.id));
              for (let b of sample) {
                try {
                  const r = await getBookingById(b.id);
                  // eslint-disable-next-line no-console
                  console.debug('[WeeklyRevenueDetailsModal] getBookingById response for', b.id, r);
                  if (r && r.errCode === 0 && r.data) {
                    // check common invoice id fields
                    const bid = r.data.invoiceId || r.data.historyId || r.data.billId || r.data.billingId || r.data.invoice_id;
                    if (bid) invoiceIds.push(bid);
                  }
                } catch (err) {
                  // ignore per-item errors
                  // eslint-disable-next-line no-console
                  console.error('[WeeklyRevenueDetailsModal] getBookingById failed for', b.id, err);
                }
              }

              if (invoiceIds.length > 0) {
                // fetch invoices if any found via fallback
                try {
                  const fetched2 = await Promise.all(
                    invoiceIds.map((id) => getInvoiceById(id).then((r) => (r && r.errCode === 0 ? r.data : null)).catch(() => null))
                  );
                  const valid2 = fetched2.filter(Boolean);
                  // eslint-disable-next-line no-console
                  console.debug('[WeeklyRevenueDetailsModal] invoices fetched via booking-details fallback:', valid2);
                  if (valid2.length > 0) {
                    setUniqueDetails(valid2);
                    setSource('invoices');
                    return;
                  }
                } catch (err) {
                  console.error('Error fetching invoices after booking-details fallback', err);
                }
              }
              // If still no invoiceIds found, try fetching invoices by patientId
              if (invoiceIds.length === 0) {
                try {
                  // gather unique patientIds from matched bookings
                  const patientIds = Array.from(new Set(matched.map((b) => b.patientId || b.patientID || b.patientid).filter(Boolean)));
                  // limit to avoid too many calls
                  const limitPatients = 6;
                  const samplePatients = patientIds.slice(0, limitPatients);
                  // eslint-disable-next-line no-console
                  console.debug('[WeeklyRevenueDetailsModal] trying getPatientInvoices for patients', samplePatients);
                  const fetchedPatientInvoices = await Promise.all(
                    samplePatients.map((pid) => getPatientInvoices(pid).then((r) => (r && r.errCode === 0 ? r.data : null)).catch(() => null))
                  );
                  // flatten and filter
                  const allInvoices = (fetchedPatientInvoices.filter(Boolean).flatMap((x) => (Array.isArray(x) ? x : [])));
                  // filter invoices by selected date (targetMoment)
                  const matchedInvoices = allInvoices.filter((inv) => {
                    const invDate = inv.createdAt || inv.date || inv.created_at || inv.invoiceDate || inv.dateCreated;
                    if (!invDate) return false;
                    const mInv = moment(invDate);
                    return mInv.isValid() && moment.utc(mInv).format('YYYY-MM-DD') === targetMoment.format('YYYY-MM-DD');
                  });
                  // debug
                  // eslint-disable-next-line no-console
                  console.debug('[WeeklyRevenueDetailsModal] matchedInvoices from patient calls:', matchedInvoices);
                    if (matchedInvoices.length > 0) {
                    setUniqueDetails(matchedInvoices);
                    setSource('invoices');
                    return;
                  }
                } catch (err) {
                  console.error('[WeeklyRevenueDetailsModal] getPatientInvoices fallback failed', err);
                }
              }
            }

            setUniqueDetails(matched);
            setSource('bookings');
            return;
          }
          // If no matched bookings by direct date extraction, try finding invoices by patient across all bookings
          // This helps when booking.date parsing fails but invoices exist for patients on that date
          try {
            const targetMoment = moment.utc(startDate);
            const patientIdsAll = Array.from(new Set(all.data.map((b) => b.patientId || b.patientID || b.patientid).filter(Boolean)));
            // limit calls
            const maxPatients = 10;
            const samplePatients = patientIdsAll.slice(0, maxPatients);
            // eslint-disable-next-line no-console
            console.debug('[WeeklyRevenueDetailsModal] trying getPatientInvoices (global) for patients', samplePatients);
            const fetchedPatientInvoicesAll = await Promise.all(
              samplePatients.map((pid) => getPatientInvoices(pid).then((r) => (r && r.errCode === 0 ? r.data : null)).catch(() => null))
            );
            const allInvs = fetchedPatientInvoicesAll.filter(Boolean).flatMap((x) => (Array.isArray(x) ? x : []));
            const matchedInvs = allInvs.filter((inv) => {
              const invDate = inv.createdAt || inv.date || inv.created_at || inv.invoiceDate || inv.dateCreated;
              if (!invDate) return false;
              const mInv = moment(invDate);
              return mInv.isValid() && moment.utc(mInv).format('YYYY-MM-DD') === targetMoment.format('YYYY-MM-DD');
            });
            // eslint-disable-next-line no-console
            console.debug('[WeeklyRevenueDetailsModal] matchedInvs from global patient search:', matchedInvs);
                if (matchedInvs.length > 0) {
              setUniqueDetails(matchedInvs);
              setSource('invoices');
              return;
            }
          } catch (err) {
            // ignore and continue
            // eslint-disable-next-line no-console
            console.error('[WeeklyRevenueDetailsModal] global getPatientInvoices fallback failed', err);
          }
        }
      } catch (err) {
        console.error('Fallback getAllBooking failed', err);
      }

      // nothing to show
      setUniqueDetails([]);
      setSource('none');
    } catch (error) {
      console.error('Error fetching revenue details', error);
      setUniqueDetails([]);
      setSource('none');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewInvoice = async (invoiceId) => {
    if (!invoiceId) return;
    // invoiceId may be an object (full invoice) or an id string/number
    try {
      setIsLoading(true);

      // If an object was passed, use it directly
      if (typeof invoiceId === 'object') {
        const invObj = invoiceId.data || invoiceId;
        // debug raw object passed in
        // eslint-disable-next-line no-console
        console.debug('[WeeklyRevenueDetailsModal] handleViewInvoice: object passed in:', invObj);
        // set invoice meta and details from object
        setSelectedInvoice(invObj);
        // robust extraction for object-case
        const patientNameFromObj =
          invObj.patientName ||
          (invObj.patientDataInvoice && `${invObj.patientDataInvoice.lastName || ''} ${invObj.patientDataInvoice.firstName || ''}`.trim()) ||
          (invObj.patient && (invObj.patient.name || invObj.patient.fullName)) ||
          '';
        const parseNumericObj = (v) => {
          if (v === undefined || v === null) return 0;
          if (typeof v === 'number') return v;
          const s = String(v).replace(/[^0-9.-]+/g, '');
          const n = Number(s);
          return Number.isFinite(n) ? n : 0;
        };
        const totalValObj = parseNumericObj(invObj.total || invObj.total_revenue || invObj.amount || invObj.totalCost || invObj.totalPrice || invObj.finalTotal || 0);
        const pickDateObj = (o) => {
          const c = o.date || o.createdAt || o.created_at || o.invoiceDate || o.dateCreated || null;
          if (!c) return null;
          if (typeof c === 'number') {
            const asMs = c.toString().length === 10 ? c * 1000 : c;
            const m = moment(asMs);
            return m.isValid() ? m : null;
          }
          const m = moment(c);
          return m.isValid() ? m : null;
        };
        const pickedObj = pickDateObj(invObj);
        setInvoiceMeta({
          id: invObj.id || invObj.invoiceId || invObj.code,
          patientName: patientNameFromObj || '-',
          total: totalValObj,
          date: pickedObj ? pickedObj.toISOString() : (invObj.date || invObj.createdAt || invObj.created_at || null),
        });

        const itemsCandidates = [invObj.items, invObj.invoiceItems, invObj.lines, invObj.details, invObj.services, invObj.itemsList, invObj.data && invObj.data.items, invObj.data && invObj.data.invoiceItems];
        const items = itemsCandidates.find((c) => Array.isArray(c) && c.length > 0);
          if (items) {
          setUniqueDetails(items);
          setSource('invoice-items');
        } else {
          setUniqueDetails([invObj]);
          setSource('invoice');
        }
        setIsInvoiceDetailOpen(true);
        return;
      }

      // If invoiceId is primitive, try to find in existing details first
      const existing = details.find((d) => d && (d.id === invoiceId || d.invoiceId === invoiceId || d.historyId === invoiceId || String(d.id) === String(invoiceId) || String(d.invoiceId) === String(invoiceId)));
      if (existing) {
        // reuse existing object (unwrap .data if present)
        const src = existing.data || existing;
        setSelectedInvoice(src);
        // robust extraction for existing entry
        const patientNameFromExisting =
          src.patientName ||
          (src.patientDataInvoice && `${src.patientDataInvoice.lastName || ''} ${src.patientDataInvoice.firstName || ''}`.trim()) ||
          (src.patient && (src.patient.name || src.patient.fullName)) ||
          '';
        const parseNumericExisting = (v) => {
          if (v === undefined || v === null) return 0;
          if (typeof v === 'number') return v;
          const s = String(v).replace(/[^0-9.-]+/g, '');
          const n = Number(s);
          return Number.isFinite(n) ? n : 0;
        };
        const totalValExisting = parseNumericExisting(src.total || src.total_revenue || src.amount || src.totalCost || src.totalPrice || src.finalTotal || 0);
        const pickDateExisting = (o) => {
          const c = o.date || o.createdAt || o.created_at || o.invoiceDate || o.dateCreated || null;
          if (!c) return null;
          if (typeof c === 'number') {
            const asMs = c.toString().length === 10 ? c * 1000 : c;
            const m = moment(asMs);
            return m.isValid() ? m : null;
          }
          const m = moment(c);
          return m.isValid() ? m : null;
        };
        const pickedExisting = pickDateExisting(src);
        setInvoiceMeta({
          id: src.id || src.invoiceId || src.code,
          patientName: patientNameFromExisting || '-',
          total: totalValExisting,
          date: pickedExisting ? pickedExisting.toISOString() : (src.date || src.createdAt || src.created_at || null),
        });
        const itemsCandidates = [src.items, src.invoiceItems, src.lines, src.details, src.services, src.itemsList, src.invoice_items, src.data && src.data.items];
        const items = itemsCandidates.find((c) => Array.isArray(c) && c.length > 0);
        if (items) {
          setUniqueDetails(items);
          setSource('invoice-items');
        } else {
          setUniqueDetails([src]);
          setSource('invoice');
        }
        setIsInvoiceDetailOpen(true);
        return;
      }

      // Otherwise, fetch from API
      const res = await getInvoiceById(invoiceId);
      // debug the API response shape
      // eslint-disable-next-line no-console
      console.debug('[WeeklyRevenueDetailsModal] getInvoiceById response:', res);
      if (res && res.errCode === 0 && res.data) {
        const inv = res.data.invoice || res.data.data || res.data;
        setSelectedInvoice(inv);
        // robust extraction for fetched invoice
        const patientNameFromInv =
          inv.patientName ||
          (inv.patientDataInvoice && `${inv.patientDataInvoice.lastName || ''} ${inv.patientDataInvoice.firstName || ''}`.trim()) ||
          (inv.patient && (inv.patient.name || inv.patient.fullName)) ||
          '';
        const parseNumericInv = (v) => {
          if (v === undefined || v === null) return 0;
          if (typeof v === 'number') return v;
          const s = String(v).replace(/[^0-9.-]+/g, '');
          const n = Number(s);
          return Number.isFinite(n) ? n : 0;
        };
        const totalValInv = parseNumericInv(inv.total || inv.total_revenue || inv.amount || inv.totalCost || inv.totalPrice || inv.grandTotal || inv.finalTotal || 0);
        const pickDateInv = (o) => {
          const c = o.date || o.createdAt || o.created_at || o.invoiceDate || o.dateCreated || null;
          if (!c) return null;
          if (typeof c === 'number') {
            const asMs = c.toString().length === 10 ? c * 1000 : c;
            const m = moment(asMs);
            return m.isValid() ? m : null;
          }
          const m = moment(c);
          return m.isValid() ? m : null;
        };
        const pickedInv = pickDateInv(inv);
        setInvoiceMeta({
          id: inv.id || inv.invoiceId || inv.code,
          patientName: patientNameFromInv || '-',
          total: totalValInv,
          date: pickedInv ? pickedInv.toISOString() : (inv.date || inv.createdAt || inv.created_at || null),
        });

        const itemsCandidates = [inv.items, inv.invoiceItems, inv.lines, inv.details, inv.services, inv.itemsList, inv.invoice_items, inv.data && inv.data.items, inv.data && inv.data.invoiceItems];
        const items = itemsCandidates.find((c) => Array.isArray(c) && c.length > 0);
        if (items) {
          setUniqueDetails(items);
          setSource('invoice-items');
        } else {
          setUniqueDetails([inv]);
          setSource('invoice');
        }
        setIsInvoiceDetailOpen(true);
        return;
      }

      // if failed to fetch and no existing object, warn user
      console.warn('[WeeklyRevenueDetailsModal] handleViewInvoice: no invoice found for id', invoiceId, res);
      alert(language === LANGUAGES.VI ? 'Không tìm thấy hóa đơn.' : 'Invoice not found.');
    } catch (error) {
      console.error('[WeeklyRevenueDetailsModal] handleViewInvoice error', error);
      alert(language === LANGUAGES.VI ? 'Lỗi khi tải hóa đơn.' : 'Error loading invoice.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrintInvoice = (invoice) => {
    if (!invoice) return;
    const printContent = `
      <div style="padding: 20px; font-family: Arial, sans-serif;">
        <h2 style="text-align: center; color: #2c5aa0;">HÓA ĐƠN KHÁM BỆNH</h2>
        <hr style="border: 1px solid #2c5aa0;">
        <div style="margin: 20px 0;">
          <h3>Thông tin bệnh nhân:</h3>
          <p><strong>Họ tên:</strong> ${invoice.patientDataInvoice?.lastName || ''} ${invoice.patientDataInvoice?.firstName || ''}</p>
          <p><strong>Email:</strong> ${invoice.patientDataInvoice?.email || ''}</p>
          <p><strong>Số điện thoại:</strong> ${invoice.patientDataInvoice?.phonenumber || ''}</p>
        </div>

        <div style="margin: 20px 0;">
          <h3>Thông tin khám bệnh:</h3>
          <p><strong>Bác sĩ:</strong> ${invoice.doctorDataInvoice?.lastName || ''} ${invoice.doctorDataInvoice?.firstName || ''}</p>
          <p><strong>Chuyên khoa:</strong> ${invoice.specialtyInvoiceData?.name || invoice.specialtyName || ''}</p>
          <p><strong>Ngày khám:</strong> ${invoice.createdAt ? moment(invoice.createdAt).format('DD/MM/YYYY HH:mm') : (invoice.date ? moment(invoice.date).format('DD/MM/YYYY HH:mm') : '')}</p>
        </div>

        <div style="margin: 20px 0;">
          <h3>Chi phí:</h3>
          <p style="font-size: 18px;"><strong>Tổng tiền:</strong> <span style="color: #e74c3c;">${formatCurrency(invoice.totalCost || invoice.total || invoice.amount || invoice.total_revenue || invoice.totalCost)}</span></p>
        </div>

        <div style="margin-top: 40px; text-align: center;">
          <p><em>Cảm ơn quý khách đã sử dụng dịch vụ!</em></p>
        </div>
      </div>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Hóa đơn khám bệnh</title>
        </head>
        <body>
          ${printContent}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // helper: parse various total fields into a numeric value (handles strings with commas/currency)
  const extractNumericTotal = (val) => {
    if (val === undefined || val === null) return 0;
    if (typeof val === 'number') return val;
    // try to extract digits, dot and minus
    const s = String(val).replace(/[^0-9.-]+/g, '');
    const n = Number(s);
    return Number.isNaN(n) ? 0 : n;
  };

  const getInvoiceLineItems = (inv) => {
    if (!inv) return [];
    // prefer currently set details when invoice-items source was chosen
    if (source === 'invoice-items' && Array.isArray(details) && details.length > 0) return details;
    const candidates = [inv.items, inv.invoiceItems, inv.lines, inv.details, inv.services, inv.itemsList, inv.invoice_items];
    const items = candidates.find((c) => Array.isArray(c) && c.length > 0);
    return items || [];
  };

  // helper to format possible date values robustly
  const formatDateValue = (val) => {
    if (!val) return '';
    try {
      let d = val;
      if (typeof d === 'number') {
        d = d.toString().length === 10 ? d * 1000 : d;
      }
      const m = moment(d);
      return m.isValid() ? m.format('DD/MM/YYYY HH:mm') : '';
    } catch (e) {
      return '';
    }
  };

  // compute total by summing line items when explicit total is missing
  const computeTotalFromItems = (items) => {
    if (!items || !Array.isArray(items) || items.length === 0) return 0;
    let sum = 0;
    for (const it of items) {
      // try quantity and unit/price fields
      const qty = Number(it.quantity || it.qty || 1) || 1;
      const unit = Number(it.unitPrice || it.price || it.amount || it.cost || 0) || 0;
      // if there is a total/amount field on the line, prefer it
      const lineTotal = Number(it.total || it.amount || (qty * unit)) || 0;
      sum += lineTotal;
    }
    return sum;
  };

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="lg">
      <ModalHeader toggle={toggle}>
        {language === LANGUAGES.VI ? `Chi tiết doanh thu ${moment(date).format('DD/MM/YYYY')}` : `Revenue details ${moment(date).format('DD/MM/YYYY')}`}
      </ModalHeader>
      <ModalBody>
        <LoadingOverlay active={isLoading} spinner={<BounceLoader color={'#86e7d4'} size={60} />}>
          {source === 'invoices' && (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Mã hóa đơn</th>
                  <th>Bệnh nhân</th>
                  <th>Tổng</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {details.map((inv, idx) => (
                  <tr key={inv.id || idx}>
                    <td>{idx + 1}</td>
                    <td>{inv.invoiceId || inv.id || '-'}</td>
                    <td>{inv.patientName || (inv.patientDataInvoice && `${inv.patientDataInvoice.lastName} ${inv.patientDataInvoice.firstName}`) || '-'}</td>
                    <td>{formatCurrency(extractNumericTotal(inv.totalCost || inv.total || inv.total_revenue || inv.amount || inv.totalPrice || inv.grandTotal || inv.finalTotal || 0))}</td>
                      <td>
                        {(inv.id || inv.invoiceId) && (
                          <Button color="primary" size="sm" onClick={() => handleViewInvoice(inv.id || inv.invoiceId)}>Xem</Button>
                        )}
                      </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          {source === 'bookings' && (
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Thời gian</th>
                  <th>Bệnh nhân</th>
                  <th>Bác sĩ</th>
                  <th>Lý do</th>
                  <th>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {details.map((b, idx) => (
                  <tr key={b.id || idx}>
                    <td>{idx + 1}</td>
                    <td>{b.timeTypeDataPatient ? (language === LANGUAGES.VI ? b.timeTypeDataPatient.valueVi : b.timeTypeDataPatient.valueEn) : ''}</td>
                    <td>{b.patientName || '-'}</td>
                    <td>{b.doctorData ? `${b.doctorData.lastName} ${b.doctorData.firstName}` : '-'}</td>
                    <td>{b.patientReason || '-'}</td>
                    <td>
                      {(b.invoiceId || b.id || b.historyId) ? (
                        <Button color="primary" size="sm" onClick={() => handleViewInvoice(b.invoiceId || b.id || b.historyId)}>Xem hóa đơn</Button>
                      ) : ('-')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          {source === 'none' && (
            <div className="text-center">{language === LANGUAGES.VI ? 'Không có chi tiết để hiển thị' : 'No details available'}</div>
          )}

          {(source === 'invoice' || source === 'invoice-items') && (
            <div className="invoice-detail">
              <div className="row mb-3">
                <div className="col-md-6">
                  <h5>Thông tin bệnh nhân</h5>
                  <p>
                    <strong>Họ tên:</strong>{' '}
                    {invoiceMeta?.patientName || details[0]?.patientName || (details[0]?.patientDataInvoice && `${details[0].patientDataInvoice.lastName || ''} ${details[0].patientDataInvoice.firstName || ''}`.trim()) || '-'}
                  </p>
                  <p><strong>Email:</strong> {details[0]?.patientDataInvoice?.email || selectedInvoice?.patientDataInvoice?.email || '-'}</p>
                  <p><strong>Số điện thoại:</strong> {details[0]?.patientDataInvoice?.phonenumber || selectedInvoice?.patientDataInvoice?.phonenumber || '-'}</p>
                  <p><strong>Địa chỉ:</strong> {details[0]?.patientDataInvoice?.address || selectedInvoice?.patientDataInvoice?.address || '-'}</p>
                </div>
                <div className="col-md-6">
                  <h5>Thông tin hóa đơn</h5>
                  <p><strong>Mã hóa đơn:</strong> {invoiceMeta?.id || details[0]?.id || details[0]?.invoiceId || '-'}</p>
                  <p><strong>Ngày:</strong> {formatDateValue(invoiceMeta?.date) || formatDateValue(details[0]?.createdAt) || formatDateValue(details[0]?.date) || ''}</p>
                  <p><strong>Bác sĩ:</strong> {details[0]?.doctorDataInvoice ? `${details[0].doctorDataInvoice.lastName || ''} ${details[0].doctorDataInvoice.firstName || ''}` : (details[0]?.doctorData ? `${details[0].doctorData.lastName || ''} ${details[0].doctorData.firstName || ''}` : '-')}</p>
                  <p><strong>Chuyên khoa:</strong> {details[0]?.specialtyInvoiceData?.name || details[0]?.specialtyName || '-'}</p>
                  <p>
                    <strong>Tổng:</strong>{' '}
                    <span style={{ color: '#e74c3c', fontWeight: 'bold' }}>
                      {(() => {
                        // prefer invoiceMeta.total if present and >0
                        if (invoiceMeta && invoiceMeta.total && Number(invoiceMeta.total) > 0) return formatCurrency(Number(invoiceMeta.total));
                        // try details[0] numeric totals
                        const candidate = extractNumericTotal(details[0]?.totalCost || details[0]?.total || details[0]?.total_revenue || details[0]?.amount || 0);
                        if (candidate && candidate > 0) return formatCurrency(candidate);
                        // try to compute from line items in details[0]
                        const items = getInvoiceLineItems(details[0] || selectedInvoice);
                        const computed = computeTotalFromItems(items);
                        return formatCurrency(computed || 0);
                      })()}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {source === 'invoice-items' && (
            <div>
              <h5>Items</h5>
              {invoiceMeta && (
                <Table bordered>
                  <tbody>
                    <tr>
                      <th>Mã hóa đơn</th>
                      <td>{invoiceMeta.id}</td>
                      <th>Bệnh nhân</th>
                      <td>{invoiceMeta.patientName}</td>
                    </tr>
                    <tr>
                      <th>Ngày</th>
                      <td>{invoiceMeta.date ? moment(invoiceMeta.date).format('DD/MM/YYYY HH:mm') : ''}</td>
                      <th>Tổng</th>
                      <td>{formatCurrency(invoiceMeta.total)}</td>
                    </tr>
                  </tbody>
                </Table>
              )}
              <Table striped bordered>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Dịch vụ</th>
                    <th>Số lượng</th>
                    <th>Đơn giá</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {details.map((it, i) => (
                    <tr key={it.id || i}>
                      <td>{i + 1}</td>
                      <td>{it.serviceName || it.name || it.itemName || '-'}</td>
                      <td>{it.quantity || it.qty || 1}</td>
                      <td>{formatCurrency(parseFloat(it.unitPrice || it.price || it.amount || 0))}</td>
                      <td>{formatCurrency(parseFloat((it.quantity || it.qty || 1) * (it.unitPrice || it.price || it.amount || 0)))}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}

          {/* debug panel removed */}

        </LoadingOverlay>
      </ModalBody>
      <ModalFooter>
        <Button color="secondary" onClick={toggle}>{language === LANGUAGES.VI ? 'Đóng' : 'Close'}</Button>
      </ModalFooter>

      {/* Nested invoice detail modal (reuses PatientInvoices layout) */}
      <Modal isOpen={isInvoiceDetailOpen} toggle={() => setIsInvoiceDetailOpen(false)} size="lg">
        <ModalHeader toggle={() => setIsInvoiceDetailOpen(false)}>Chi tiết hóa đơn</ModalHeader>
        <ModalBody>
          {selectedInvoice ? (
            <div className="invoice-detail">
              <div className="row">
                <div className="col-md-6">
                  <h5>Thông tin bệnh nhân</h5>
                  <p><strong>Họ tên:</strong> {invoiceMeta?.patientName || `${selectedInvoice.patientDataInvoice?.lastName || ''} ${selectedInvoice.patientDataInvoice?.firstName || ''}`.trim()}</p>
                  <p><strong>Email:</strong> {selectedInvoice.patientDataInvoice?.email || invoiceMeta?.email || '-'}</p>
                  <p><strong>Số điện thoại:</strong> {selectedInvoice.patientDataInvoice?.phonenumber || invoiceMeta?.phone || '-'}</p>
                  <p><strong>Địa chỉ:</strong> {selectedInvoice.patientDataInvoice?.address || '-'}</p>
                </div>
                <div className="col-md-6">
                  <h5>Thông tin khám bệnh</h5>
                  <p><strong>Bác sĩ:</strong> {selectedInvoice.doctorDataInvoice?.lastName} {selectedInvoice.doctorDataInvoice?.firstName}</p>
                  <p><strong>Chuyên khoa:</strong> {selectedInvoice.specialtyInvoiceData?.name || selectedInvoice.specialtyName}</p>
                  <p><strong>Ngày khám:</strong> {formatDateValue(selectedInvoice.createdAt) || formatDateValue(selectedInvoice.date) || formatDateValue(invoiceMeta?.date) || ''}</p>
                  <p>
                    <strong>Tổng tiền:</strong>{' '}
                    <span style={{ color: '#e74c3c', fontWeight: 'bold', fontSize: '18px' }}>
                      {(() => {
                        if (invoiceMeta && invoiceMeta.total && Number(invoiceMeta.total) > 0) return formatCurrency(Number(invoiceMeta.total));
                        const candidate = extractNumericTotal(selectedInvoice.totalCost || selectedInvoice.total || selectedInvoice.amount || selectedInvoice.total_revenue || 0);
                        if (candidate && candidate > 0) return formatCurrency(candidate);
                        const items = getInvoiceLineItems(selectedInvoice);
                        const computed = computeTotalFromItems(items);
                        return formatCurrency(computed || 0);
                      })()}
                    </span>
                  </p>
                </div>
              </div>

              {/* line items table */}
              {(() => {
                const lineItems = getInvoiceLineItems(selectedInvoice);
                if (lineItems && lineItems.length > 0) {
                  return (
                    <div style={{ marginTop: 20 }}>
                      <h5>Chi tiết dịch vụ</h5>
                      <Table striped bordered>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Dịch vụ</th>
                            <th>Số lượng</th>
                            <th>Đơn giá</th>
                            <th>Thành tiền</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lineItems.map((it, idx) => (
                            <tr key={it.id || idx}>
                              <td>{idx + 1}</td>
                              <td>{it.serviceName || it.name || it.itemName || it.title || '-'}</td>
                              <td>{it.quantity || it.qty || 1}</td>
                              <td>{formatCurrency(parseFloat(it.unitPrice || it.price || it.amount || it.cost || 0))}</td>
                              <td>{formatCurrency(parseFloat((it.quantity || it.qty || 1) * (it.unitPrice || it.price || it.amount || it.cost || 0)))}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          ) : null}
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setIsInvoiceDetailOpen(false)}>Đóng</Button>
          {selectedInvoice && (
            <Button color="primary" onClick={() => handlePrintInvoice(selectedInvoice)}>
              <i className="fas fa-print"></i> In hóa đơn
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </Modal>
  );
};

export default WeeklyRevenueDetailsModal;
