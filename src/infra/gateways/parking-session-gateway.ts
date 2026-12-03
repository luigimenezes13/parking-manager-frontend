export interface ParkingSessionGateway {
  forceFinish(sessionId: string): Promise<void>;
  forcePlate(sessionId: string, plate: string): Promise<void>;
  forceOccupy(spotId: string, plate: string): Promise<void>;
}
