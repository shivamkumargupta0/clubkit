require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clubkit';

const User = require('../models/User');
const Club = require('../models/Club');
const Equipment = require('../models/Equipment');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const Maintenance = require('../models/Maintenance');
const ActivityLog = require('../models/ActivityLog');
const Settings = require('../models/Settings');

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany({}),
      Club.deleteMany({}),
      Equipment.deleteMany({}),
      Booking.deleteMany({}),
      Notification.deleteMany({}),
      Maintenance.deleteMany({}),
      ActivityLog.deleteMany({}),
      Settings.deleteMany({})
    ]);
    console.log('Cleared all collections');

    const adminPassword = 'Admin@123';
    const managerPassword = 'Manager@123';
    const studentPassword = 'Student@123';

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@clubkit.edu',
      password: adminPassword,
      role: 'super_admin',
      college: 'ClubKit University',
      isActive: true
    });

    const danceManager = await User.create({
      name: 'Priya Sharma',
      email: 'dance.manager@clubkit.edu',
      password: managerPassword,
      role: 'club_manager',
      college: 'ClubKit University',
      clubName: 'Rhythm Dance Society',
      isActive: true
    });

    const photoManager = await User.create({
      name: 'Arjun Mehta',
      email: 'photo.manager@clubkit.edu',
      password: managerPassword,
      role: 'club_manager',
      college: 'ClubKit University',
      clubName: 'Aperture Photography Club',
      isActive: true
    });

    const techManager = await User.create({
      name: 'Riya Patel',
      email: 'tech.manager@clubkit.edu',
      password: managerPassword,
      role: 'club_manager',
      college: 'ClubKit University',
      clubName: 'TechFest Committee',
      isActive: true
    });

    const students = await User.create([
      { name: 'Amit Kumar', email: 'student1@clubkit.edu', password: studentPassword, role: 'student', college: 'ClubKit University', isActive: true },
      { name: 'Sneha Reddy', email: 'student2@clubkit.edu', password: studentPassword, role: 'student', college: 'ClubKit University', isActive: true },
      { name: 'Rahul Verma', email: 'student3@clubkit.edu', password: studentPassword, role: 'student', college: 'ClubKit University', isActive: true },
      { name: 'Pooja Nair', email: 'student4@clubkit.edu', password: studentPassword, role: 'student', college: 'ClubKit University', isActive: true },
      { name: 'Karan Singh', email: 'student5@clubkit.edu', password: studentPassword, role: 'student', college: 'ClubKit University', isActive: true }
    ]);

    const danceClub = await Club.create({
      name: 'Rhythm Dance Society',
      description: 'Classical and contemporary dance society managing portable PA systems, rehearsal speakers, stage lighting rigs, and backdrop frames.',
      college: 'ClubKit University',
      category: 'cultural',
      manager: danceManager._id,
      contactEmail: 'dance.manager@clubkit.edu',
      isApproved: true,
      isActive: true
    });

    const photoClub = await Club.create({
      name: 'Aperture Photography Club',
      description: 'Campus photography and film production collective lending full-frame cameras, cinema rigs, 3-point softbox lighting, and aerial gear.',
      college: 'ClubKit University',
      category: 'technical',
      manager: photoManager._id,
      contactEmail: 'photo.manager@clubkit.edu',
      isApproved: true,
      isActive: true
    });

    const techClub = await Club.create({
      name: 'TechFest Committee',
      description: 'Annual technical festival organizing committee sharing laser projectors, conference tables, microcontroller kits, and presentation remotes.',
      college: 'ClubKit University',
      category: 'technical',
      manager: techManager._id,
      contactEmail: 'tech.manager@clubkit.edu',
      isApproved: true,
      isActive: true
    });

    await Promise.all([
      User.findByIdAndUpdate(danceManager._id, { clubId: danceClub._id }),
      User.findByIdAndUpdate(photoManager._id, { clubId: photoClub._id }),
      User.findByIdAndUpdate(techManager._id, { clubId: techClub._id })
    ]);

    const equipment = await Equipment.create([
      {
        name: 'JBL Xtreme Bluetooth Speaker',
        description: 'Rugged portable speaker with 360-degree stereo output, woven grill, carrying strap, and 15-hour battery life for outdoor rehearsals.',
        category: 'audio',
        images: ['/equipment/jbl-speaker.jpg'],
        ownerClub: danceClub._id,
        quantity: 2,
        availableQuantity: 2,
        condition: 'excellent',
        location: 'Dance Studio · Room 204',
        availabilityStatus: 'available',
        borrowingInstructions: 'Collect from Dance Studio. Return fully charged with USB-C power adapter.'
      },
      {
        name: 'Portable PA System (500W + Mixer)',
        description: '12-inch powered PA speaker on tripod stand with compact 6-channel mixer, wired dynamic vocal microphone, and coiled XLR cable.',
        category: 'audio',
        images: ['/equipment/pa-system.jpg'],
        ownerClub: danceClub._id,
        quantity: 1,
        availableQuantity: 1,
        condition: 'good',
        location: 'Dance Studio · AV Closet',
        availabilityStatus: 'maintenance',
        borrowingInstructions: 'Requires basic mixer check at handover. Return all XLR and power leads coiled.'
      },
      {
        name: 'LED Stage Spotlights (Set of 4)',
        description: 'Four cast-aluminum RGBW LED PAR spotlights mounted on a pre-wired truss bar with collapsible tripod stand.',
        category: 'lighting',
        images: ['/equipment/stage-lights.jpg'],
        ownerClub: danceClub._id,
        quantity: 2,
        availableQuantity: 2,
        condition: 'good',
        location: 'Dance Studio · Stage Store',
        availabilityStatus: 'available',
        borrowingInstructions: 'Tighten truss clamps firmly before powering on. Allow 10 minutes cool-down before packing.'
      },
      {
        name: 'Adjustable Stage Backdrop Stand',
        description: 'Telescopic 3m x 2.5m aluminum backdrop frame with matte forest-green and cream muslin drapery panels.',
        category: 'stage_decoration',
        images: ['/equipment/backdrop-stand.jpg'],
        ownerClub: danceClub._id,
        quantity: 2,
        availableQuantity: 2,
        condition: 'good',
        location: 'Dance Studio · Storage Bay',
        availabilityStatus: 'available',
        borrowingInstructions: 'Fold muslin fabric neatly into zip bag. Report any snags or missing clamps.'
      },
      {
        name: 'Sony Alpha Full-Frame Camera Kit',
        description: 'Full-frame mirrorless camera body with 24-105mm f/4 G zoom lens, two NP-FZ100 batteries, and weather-sealed SD card case.',
        category: 'photography',
        images: ['/equipment/canon-dslr.jpg'],
        ownerClub: photoClub._id,
        quantity: 3,
        availableQuantity: 3,
        condition: 'excellent',
        location: 'Photography Lab · Room 118',
        availabilityStatus: 'available',
        borrowingInstructions: 'Sign equipment register at Media Lab. Back up and clear SD cards before return.'
      },
      {
        name: 'Sony FX3 Cinema Camera Rig',
        description: 'Compact full-frame cinema line camera rigged with XLR top handle, prime cine lens, side grip, and matte box filter holder.',
        category: 'photography',
        images: ['/equipment/sony-fx3.jpg'],
        ownerClub: photoClub._id,
        quantity: 1,
        availableQuantity: 1,
        condition: 'excellent',
        location: 'Photography Lab · Room 118',
        availabilityStatus: 'available',
        borrowingInstructions: 'For verified event videographers only. Keep lens cap fitted during transit.'
      },
      {
        name: '3-Point Studio Softbox Lighting Kit',
        description: 'Two continuous softbox key/fill lights on aluminum stands with collapsible 5-in-1 silver/white bounce reflector.',
        category: 'lighting',
        images: ['/equipment/studio-lighting.jpg'],
        ownerClub: photoClub._id,
        quantity: 2,
        availableQuantity: 2,
        condition: 'good',
        location: 'Photography Lab · Studio B',
        availabilityStatus: 'available',
        borrowingInstructions: 'Book 24 hours ahead. Sandbag stands if used outdoors.'
      },
      {
        name: 'DJI Mavic 3 Aerial Drone',
        description: 'Foldable Hasselblad-sensor 4K drone with obstacle avoidance, 46-minute flight battery, and DJI RC screen controller.',
        category: 'photography',
        images: ['/equipment/dji-drone.jpg'],
        ownerClub: photoClub._id,
        quantity: 1,
        availableQuantity: 1,
        condition: 'excellent',
        location: 'Photography Lab · Locker 02',
        availabilityStatus: 'available',
        borrowingInstructions: 'Licensed student operators only. Requires campus outdoor flight clearance.'
      },
      {
        name: 'Epson 4K Laser Conference Projector',
        description: '5,000-lumen 4K UHD laser projector with HDMI/USB-C cables for auditorium keynotes and open-air screenings.',
        category: 'projectors',
        images: ['/equipment/laser-projector.jpg'],
        ownerClub: techClub._id,
        quantity: 3,
        availableQuantity: 2,
        condition: 'excellent',
        location: 'Tech Lab · AV Desk',
        availabilityStatus: 'available',
        borrowingInstructions: 'Let fan complete cool-down cycle before unplugging power cord.'
      },
      {
        name: 'Foldable Conference Tables (Set of 10)',
        description: 'Birch-laminate folding workshop tables with locking matte-black steel legs for hackathons and registration booths.',
        category: 'furniture',
        images: ['/equipment/conference-tables.jpg'],
        ownerClub: techClub._id,
        quantity: 10,
        availableQuantity: 10,
        condition: 'good',
        location: 'Tech Lab · Basement Bay',
        availabilityStatus: 'available',
        borrowingInstructions: 'Wipe tabletops and lock folding legs flat before stacking.'
      },
      {
        name: 'Arduino & Sensor Prototyping Kits (Set of 20)',
        description: 'Compartment organizer kits containing Arduino Uno boards, ultrasonic sensors, breadboards, resistors, and jumper harnesses.',
        category: 'miscellaneous',
        images: ['/equipment/arduino-kits.jpg'],
        ownerClub: techClub._id,
        quantity: 20,
        availableQuantity: 20,
        condition: 'good',
        location: 'Tech Lab · Electronics Rack',
        availabilityStatus: 'available',
        borrowingInstructions: 'Verify resistor and jumper count against lid checklist prior to return.'
      },
      {
        name: 'Wireless Presentation Clicker (Set of 5)',
        description: 'Ergonomic 2.4GHz wireless slide presenters with green laser pointer and storable USB-A receiver.',
        category: 'miscellaneous',
        images: ['/equipment/presentation-clicker.jpg'],
        ownerClub: techClub._id,
        quantity: 5,
        availableQuantity: 5,
        condition: 'excellent',
        location: 'Tech Lab · AV Desk',
        availabilityStatus: 'available',
        borrowingInstructions: 'Dock USB receiver inside battery compartment before returning.'
      }
    ]);

    const now = new Date();
    const dayShift = (days) => {
      const d = new Date(now);
      d.setDate(d.getDate() + days);
      return d;
    };

    const bookings = await Booking.create([
      {
        requester: students[0]._id,
        equipment: equipment[0]._id,
        ownerClub: danceClub._id,
        quantity: 1,
        startDate: dayShift(4),
        returnDate: dayShift(7),
        eventName: 'Inter-College Cultural Fest',
        purpose: 'Rehearsal playback audio for stage choreography practice',
        notes: 'Can collect from Dance Studio after 4 PM',
        status: 'pending'
      },
      {
        requester: students[1]._id,
        equipment: equipment[4]._id,
        ownerClub: photoClub._id,
        quantity: 2,
        startDate: dayShift(5),
        returnDate: dayShift(8),
        eventName: 'Annual Sports Day Coverage',
        purpose: 'Track and field media coverage for student newsletter',
        status: 'approved'
      },
      {
        requester: students[2]._id,
        equipment: equipment[8]._id,
        ownerClub: techClub._id,
        quantity: 1,
        startDate: dayShift(-2),
        returnDate: dayShift(2),
        eventName: 'Applied ML Workshop Series',
        purpose: 'Main lecture hall projection for 120 student attendees',
        status: 'checked_out',
        checkoutDate: dayShift(-2)
      },
      {
        requester: students[3]._id,
        equipment: equipment[2]._id,
        ownerClub: danceClub._id,
        quantity: 1,
        startDate: dayShift(-14),
        returnDate: dayShift(-10),
        eventName: 'Freshers Welcome Showcase',
        purpose: 'Warm wash stage lighting for auditorium acoustic night',
        status: 'returned',
        checkoutDate: dayShift(-14),
        actualReturnDate: dayShift(-10),
        returnCondition: 'good'
      },
      {
        requester: students[4]._id,
        equipment: equipment[7]._id,
        ownerClub: photoClub._id,
        quantity: 1,
        startDate: dayShift(5),
        returnDate: dayShift(7),
        eventName: 'Campus Aerial Reel',
        purpose: 'Opening aerial sequence for orientation film',
        status: 'rejected',
        rejectionReason: 'Drone loans require a certified campus operator license on file.'
      },
      {
        requester: students[0]._id,
        equipment: equipment[9]._id,
        ownerClub: techClub._id,
        quantity: 4,
        startDate: dayShift(3),
        returnDate: dayShift(5),
        eventName: 'Science Club Demo Booths',
        purpose: 'Exhibit tables in the central atrium',
        status: 'cancelled'
      },
      {
        requester: students[1]._id,
        equipment: equipment[6]._id,
        ownerClub: photoClub._id,
        quantity: 1,
        startDate: dayShift(3),
        returnDate: dayShift(6),
        eventName: 'Portrait Studio Booth',
        purpose: 'Softbox lighting for club headshots session',
        status: 'pending'
      },
      {
        requester: students[2]._id,
        equipment: equipment[1]._id,
        ownerClub: danceClub._id,
        quantity: 1,
        startDate: dayShift(-8),
        returnDate: dayShift(-5),
        eventName: 'Department Farewell Night',
        purpose: 'Stage speech and background audio',
        status: 'returned',
        checkoutDate: dayShift(-8),
        actualReturnDate: dayShift(-5),
        returnCondition: 'fair',
        damageNotes: 'Right XLR cable connector feels loose; flagged for technician check.'
      }
    ]);

    await Notification.create([
      {
        recipient: students[0]._id,
        title: 'Booking Request Submitted',
        message: 'Your request for "JBL Xtreme Bluetooth Speaker" is waiting for Rhythm Dance Society review.',
        type: 'general',
        isRead: false,
        relatedBooking: bookings[0]._id
      },
      {
        recipient: students[1]._id,
        title: 'Booking Approved!',
        message: 'Your request for "Sony Alpha Full-Frame Camera Kit" for Annual Sports Day Coverage was approved.',
        type: 'booking_approved',
        isRead: true,
        relatedBooking: bookings[1]._id
      },
      {
        recipient: students[4]._id,
        title: 'Booking Rejected',
        message: 'Your request for "DJI Mavic 3 Aerial Drone" was rejected: requires certified operator license.',
        type: 'booking_rejected',
        isRead: false,
        relatedBooking: bookings[4]._id
      },
      {
        recipient: students[2]._id,
        title: 'Return Inspection Logged',
        message: 'Issue noted on "Portable PA System (500W + Mixer)": Right XLR cable connector feels loose.',
        type: 'issue_reported',
        isRead: false,
        relatedBooking: bookings[7]._id
      },
      {
        recipient: danceManager._id,
        title: 'New Booking Request',
        message: `${students[0].name} requested "JBL Xtreme Bluetooth Speaker" for "Inter-College Cultural Fest".`,
        type: 'general',
        isRead: false,
        relatedBooking: bookings[0]._id
      }
    ]);

    await Maintenance.create([
      {
        equipment: equipment[1]._id,
        reportedBy: danceManager._id,
        description: 'Right channel XLR latch is intermittent; awaiting replacement Neutrik connector.',
        status: 'in_progress'
      },
      {
        equipment: equipment[10]._id,
        reportedBy: techManager._id,
        description: 'Kit #7 restocking jumper wire bundle after weekend hackathon.',
        status: 'resolved',
        resolvedAt: dayShift(-1)
      }
    ]);

    await ActivityLog.create([
      { user: admin._id, action: 'SYSTEM_SEEDED', entityType: 'System', entityId: 'init', description: 'Initial campus clubs, equipment, and accounts provisioned' },
      { user: admin._id, action: 'CLUB_APPROVED', entityType: 'Club', entityId: danceClub._id.toString(), description: 'Club "Rhythm Dance Society" verified' },
      { user: admin._id, action: 'CLUB_APPROVED', entityType: 'Club', entityId: photoClub._id.toString(), description: 'Club "Aperture Photography Club" verified' },
      { user: admin._id, action: 'CLUB_APPROVED', entityType: 'Club', entityId: techClub._id.toString(), description: 'Club "TechFest Committee" verified' },
      { user: students[2]._id, action: 'BOOKING_CHECKOUT', entityType: 'Booking', entityId: bookings[2]._id.toString(), description: 'Checked out 1x "Epson 4K Laser Conference Projector"' },
      { user: students[0]._id, action: 'BOOKING_CREATED', entityType: 'Booking', entityId: bookings[0]._id.toString(), description: 'Amit Kumar requested 1x "JBL Xtreme Bluetooth Speaker"' }
    ]);

    await Settings.create({
      key: 'platform',
      campusName: 'ClubKit University Student Affairs',
      maxBorrowDays: 7,
      escalationEmail: 'studentaffairs@clubkit.edu',
      requireClubApproval: true,
      allowSameDayBooking: true
    });

    console.log('\nClubKit Seed Data Provisioned Successfully!');
    console.log('Users: 9 | Clubs: 3 | Equipment: 12 (with studio photos) | Bookings: 8\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
