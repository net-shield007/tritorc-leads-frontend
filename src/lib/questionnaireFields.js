// Every question on the website questionnaires, in the order the visitor sees them, so the admin can show
// the unanswered ones too. Generated from the form definitions (mock/Tritorc_*_Questionnaire.html in the
// website repo); answers whose key is not listed here are still shown, under "Other answers".
export const QUESTIONNAIRE_FIELDS = {
  "hot-tap": [
    {
      "title": "Customer Information",
      "fields": [
        {
          "key": "company",
          "label": "Company Name"
        },
        {
          "key": "contactName",
          "label": "Customer Name / Contact"
        },
        {
          "key": "address",
          "label": "Address"
        },
        {
          "key": "site",
          "label": "Site"
        },
        {
          "key": "endClient",
          "label": "End Client"
        },
        {
          "key": "clientRef",
          "label": "Client Ref. No."
        },
        {
          "key": "email",
          "label": "Email"
        },
        {
          "key": "mobile",
          "label": "Mobile No."
        },
        {
          "key": "estStartDate",
          "label": "Estimated Start Date"
        }
      ]
    },
    {
      "title": "Main Pipe Details",
      "fields": [
        {
          "key": "mainNominalSize",
          "label": "Nominal Size"
        },
        {
          "key": "mainOD",
          "label": "Outer Diameter (OD)"
        },
        {
          "key": "mainSchedule",
          "label": "Schedule"
        },
        {
          "key": "mainWallThickness",
          "label": "Wall Thickness"
        },
        {
          "key": "mainMaterial",
          "label": "Material / Grade"
        },
        {
          "key": "mainOrientation",
          "label": "Orientation"
        },
        {
          "key": "mainConstruction",
          "label": "Type of Construction"
        }
      ]
    },
    {
      "title": "Branch Pipe Details",
      "fields": [
        {
          "key": "branchNominalSize",
          "label": "Nominal Size"
        },
        {
          "key": "branchSchedule",
          "label": "Schedule [Dim F]"
        },
        {
          "key": "branchWallThickness",
          "label": "Wall Thickness"
        },
        {
          "key": "branchOrientation",
          "label": "Orientation of Tap [Fig B]"
        },
        {
          "key": "branchAngle",
          "label": "Branch Angle [Fig C]"
        },
        {
          "key": "branchFlangeRating",
          "label": "Flange Rating"
        },
        {
          "key": "branchFlangeMaterial",
          "label": "Flange Material"
        }
      ]
    },
    {
      "title": "Line Parameters",
      "fields": [
        {
          "key": "designPressure",
          "label": "Design Pressure"
        },
        {
          "key": "operatingPressure",
          "label": "Operating Pressure"
        },
        {
          "key": "designTemp",
          "label": "Design Temperature"
        },
        {
          "key": "operatingTemp",
          "label": "Operating Temperature"
        },
        {
          "key": "velocity",
          "label": "Velocity during Tap"
        },
        {
          "key": "lineMedium",
          "label": "Line Medium"
        },
        {
          "key": "sourService",
          "label": "Sour Service"
        },
        {
          "key": "ppmPercent",
          "label": "% age PPM"
        },
        {
          "key": "coatingInternal",
          "label": "Coating Internal"
        },
        {
          "key": "isLinePiggable",
          "label": "Is Line Piggable"
        }
      ]
    },
    {
      "title": "Valve & Location Details",
      "fields": [
        {
          "key": "valveType",
          "label": "Valve Type"
        },
        {
          "key": "valveFlangeJointType",
          "label": "Valve Flange Joint Type"
        },
        {
          "key": "valveMinBore",
          "label": "Min Bore of Valve [Dim E]"
        },
        {
          "key": "valveFaceToFace",
          "label": "Valve Face-to-Face [Dim C]"
        },
        {
          "key": "valveFaceToSeat",
          "label": "Valve Face-to-Seat [Dim D]"
        },
        {
          "key": "valveHeadroom",
          "label": "Headroom above Valve [Dim B]"
        },
        {
          "key": "topOfPipeToFlange",
          "label": "Top of Pipe to Flange [Dim A]"
        },
        {
          "key": "tappingElevation",
          "label": "Tapping Elevation"
        },
        {
          "key": "heightAboveBelow",
          "label": "Height Above / Below"
        }
      ]
    },
    {
      "title": "Hot Tap Fitting Details",
      "fields": [
        {
          "key": "fittingType",
          "label": "Type of Fitting"
        },
        {
          "key": "fittingFlange",
          "label": "Type of Flange"
        },
        {
          "key": "designCode",
          "label": "Design Code"
        },
        {
          "key": "designFactor",
          "label": "Design Factor (if not B31.3)"
        },
        {
          "key": "corrosionAllowance",
          "label": "Corrosion Allowance"
        },
        {
          "key": "flowThruBars",
          "label": "Flow-Thru Bars Required"
        },
        {
          "key": "naceMR0175",
          "label": "NACE MR 0175"
        },
        {
          "key": "stressRelieved",
          "label": "Stress Relieved"
        },
        {
          "key": "hydroTested",
          "label": "HIC Testing Required"
        }
      ]
    },
    {
      "title": "Supply & Installation",
      "fields": [
        {
          "key": "supplyStandard",
          "label": "Supply"
        },
        {
          "key": "aboveBelow",
          "label": "Above / Below Ground"
        },
        {
          "key": "pipeSeam",
          "label": "Pipe Seam Type"
        }
      ]
    },
    {
      "title": "Taps for Installing Probes",
      "fields": [
        {
          "key": "tapsForProbes",
          "label": "Taps for Installing Probes"
        },
        {
          "key": "maxProbeDia",
          "label": "Max Diameter of Probe"
        },
        {
          "key": "tapsOffset",
          "label": "Are Taps Offset"
        },
        {
          "key": "valveRemovedAfterTap",
          "label": "Valve to be Removed after Tap"
        }
      ]
    },
    {
      "title": "Special Requirements & Documents",
      "fields": [
        {
          "key": "specialRequirements",
          "label": "Special Requirements (WPS, NDE, 3.2 Certification, etc.)"
        },
        {
          "key": "clientDocuments",
          "label": "Client Specific Documents (list, if any)"
        }
      ]
    }
  ],
  "pipe-freezing": [
    {
      "title": "Customer Data",
      "fields": [
        {
          "key": "company",
          "label": "Company"
        },
        {
          "key": "contactName",
          "label": "Contact Person Name"
        },
        {
          "key": "phone",
          "label": "Phone"
        },
        {
          "key": "department",
          "label": "Department"
        },
        {
          "key": "email",
          "label": "E-Mail"
        },
        {
          "key": "startDate",
          "label": "Expected Job Start Date"
        },
        {
          "key": "numFreezing",
          "label": "Number of Freezing"
        }
      ]
    },
    {
      "title": "On-Site Conditions",
      "fields": [
        {
          "key": "spaceRadial",
          "label": "Free Space for Freezing Collar — Radial"
        },
        {
          "key": "spaceAxial",
          "label": "Free Space for Freezing Collar — Axial"
        },
        {
          "key": "holdTime",
          "label": "Hold Time of Freezing"
        },
        {
          "key": "distTank",
          "label": "Distance from Tank to Freezing Location"
        },
        {
          "key": "posHorizontal",
          "label": "Freezing Position — Horizontal"
        },
        {
          "key": "posVertical",
          "label": "Freezing Position — Vertical"
        },
        {
          "key": "routeClarified",
          "label": "Route of Transport Clarified?"
        }
      ]
    },
    {
      "title": "Pipe Data",
      "fields": [
        {
          "key": "nominalDN",
          "label": "Nominal Pipe Diameter"
        },
        {
          "key": "material",
          "label": "Material"
        },
        {
          "key": "nominalPN",
          "label": "Nominal Operating Pressure"
        },
        {
          "key": "noFlow",
          "label": "Is the Pipe without Flow?"
        },
        {
          "key": "maxPressure",
          "label": "Operating Pressure Max."
        },
        {
          "key": "insulated",
          "label": "Is the Pipe Insulated?"
        },
        {
          "key": "maxTemp",
          "label": "Operating Temperature Max."
        },
        {
          "key": "innerCoated",
          "label": "Is the Pipe Inner Coated?"
        },
        {
          "key": "medium",
          "label": "Medium"
        },
        {
          "key": "seamless",
          "label": "Is the Pipe Seamless Welded?"
        },
        {
          "key": "freezePoint",
          "label": "Freezing Point of Medium"
        },
        {
          "key": "lengthwise",
          "label": "Is the Pipe Lengthwise Welded?"
        },
        {
          "key": "outerDia",
          "label": "Outer Diameter"
        },
        {
          "key": "spiral",
          "label": "Is the Pipe Spiral Welded?"
        },
        {
          "key": "wallThickness",
          "label": "Wall Thickness"
        }
      ]
    },
    {
      "title": "Remarks",
      "fields": [
        {
          "key": "remarks",
          "label": "Remarks"
        }
      ]
    }
  ]
};
