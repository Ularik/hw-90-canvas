export interface DrawCoordinates {
  x: number;
  y: number;
}

export interface IncomingMessage {
  type: string;
  payload: DrawCoordinates;
}