import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
    cors: {
        origin: '*', // Allow all origins for development
    },
})
export class ObjectsGateway
    implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private logger = new Logger('ObjectsGateway');

    handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }

    /**
     * Emit object:created event to all connected clients
     */
    emitObjectCreated(object: any) {
        this.server.emit('object:created', { object });
        this.logger.log(`Emitted object:created for object ${object._id}`);
    }

    /**
     * Emit object:updated event to all connected clients
     */
    emitObjectUpdated(object: any) {
        this.server.emit('object:updated', { object });
        this.logger.log(`Emitted object:updated for object ${object._id}`);
    }

    /**
     * Emit object:deleted event to all connected clients
     */
    emitObjectDeleted(objectId: string) {
        this.server.emit('object:deleted', { objectId });
        this.logger.log(`Emitted object:deleted for object ${objectId}`);
    }
}
