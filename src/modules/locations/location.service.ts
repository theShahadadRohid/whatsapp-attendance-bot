
import { AppError } from "../../common/errors/app-error.js";

const EARTH_RADIUS_METERS = 6_371_000;

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/**
 * Calculates the distance between two geographic coordinates
 * using the Haversine formula.
 */
function calculateDistanceMeters(
  origin: Coordinates,
  destination: Coordinates,
): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(
    destination.latitude - origin.latitude,
  );

  const longitudeDifference = toRadians(
    destination.longitude - origin.longitude,
  );

  const originLatitude = toRadians(origin.latitude);
  const destinationLatitude = toRadians(destination.latitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(originLatitude) *
      Math.cos(destinationLatitude) *
      Math.sin(longitudeDifference / 2) ** 2;

  const centralAngle =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a),
    );

  return EARTH_RADIUS_METERS * centralAngle;
}

/**
 * Validates geographic coordinates.
 */
function validateCoordinates(location: Coordinates): void {
  const { latitude, longitude } = location;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new AppError(
      "Invalid location coordinates.",
      400,
      "INVALID_LOCATION",
    );
  }
}

/**
 * Validates an employee's GPS location against a registered
 * reference location and its allowed radius.
 *
 * The reference location and radius must be supplied by the
 * organization-specific attendance configuration.
 */
export function validateLocationWithinRadius(
  employeeLocation: Coordinates,
  referenceLocation: Coordinates,
  radiusMeters: number,
  outsideErrorMessage: string,
  outsideErrorCode: string,
): { distanceMeters: number } {
  validateCoordinates(employeeLocation);
  validateCoordinates(referenceLocation);

  if (!Number.isFinite(radiusMeters) || radiusMeters <= 0) {
    throw new AppError(
      "Invalid location radius configuration.",
      500,
      "INVALID_LOCATION_RADIUS",
    );
  }

  const distanceMeters = calculateDistanceMeters(
    referenceLocation,
    employeeLocation,
  );

  if (distanceMeters > radiusMeters) {
    throw new AppError(
      outsideErrorMessage,
      403,
      outsideErrorCode,
    );
  }

  return {
    distanceMeters: Math.round(distanceMeters * 100) / 100,
  };
}
