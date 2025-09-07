import { AccessToken, RoomServiceClient } from 'livekit-server-sdk';
import { LiveKitConfig } from '@patient-registration/shared';
import { v4 as uuidv4 } from 'uuid';

export class LiveKitService {
  private roomService: RoomServiceClient;
  private apiKey: string;
  private apiSecret: string;
  private wsUrl: string;

  constructor() {
    this.apiKey = process.env.LIVEKIT_API_KEY || '';
    this.apiSecret = process.env.LIVEKIT_API_SECRET || '';
    this.wsUrl = process.env.LIVEKIT_WS_URL || 'ws://localhost:7880';

    if (!this.apiKey || !this.apiSecret) {
      throw new Error('LiveKit API credentials not found in environment variables');
    }

    this.roomService = new RoomServiceClient(this.wsUrl, this.apiKey, this.apiSecret);
  }

  async createVoiceSession(patientId: string): Promise<LiveKitConfig & { sessionId: string; roomName: string }> {
    const sessionId = uuidv4();
    const roomName = `patient-registration-${sessionId}`;
    
    try {
      // Create room
      await this.roomService.createRoom({
        name: roomName,
        emptyTimeout: 10 * 60, // 10 minutes
        maxParticipants: 2, // Patient and agent
      });

      // Generate access token for the patient
      const token = await this.generateAccessToken(roomName, patientId);

      return {
        sessionId,
        roomName,
        wsUrl: this.wsUrl,
        token
      };
    } catch (error) {
      throw new Error(`Failed to create LiveKit voice session: ${error}`);
    }
  }

  async endVoiceSession(sessionId: string): Promise<void> {
    const roomName = `patient-registration-${sessionId}`;
    
    try {
      // Delete the room
      await this.roomService.deleteRoom(roomName);
    } catch (error) {
      // Room might not exist or already be deleted
      console.warn(`Failed to delete room ${roomName}:`, error);
    }
  }

  async generateAccessToken(roomName: string, participantIdentity: string): Promise<string> {
    const at = new AccessToken(this.apiKey, this.apiSecret, {
      identity: participantIdentity,
    });

    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    return await at.toJwt();
  }

  async generateAgentToken(roomName: string): Promise<string> {
    const agentIdentity = `agent-${uuidv4()}`;
    
    const at = new AccessToken(this.apiKey, this.apiSecret, {
      identity: agentIdentity,
    });

    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
      // Agent-specific permissions
      roomAdmin: true,
    });

    return await at.toJwt();
  }

  async getRoomParticipants(roomName: string) {
    try {
      const participants = await this.roomService.listParticipants(roomName);
      return participants;
    } catch (error) {
      throw new Error(`Failed to get room participants: ${error}`);
    }
  }

  async muteParticipant(roomName: string, participantIdentity: string) {
    try {
      await this.roomService.mutePublishedTrack(roomName, participantIdentity, '', true);
    } catch (error) {
      throw new Error(`Failed to mute participant: ${error}`);
    }
  }

  async unmuteParticipant(roomName: string, participantIdentity: string) {
    try {
      await this.roomService.mutePublishedTrack(roomName, participantIdentity, '', false);
    } catch (error) {
      throw new Error(`Failed to unmute participant: ${error}`);
    }
  }
}
