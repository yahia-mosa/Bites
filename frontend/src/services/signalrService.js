import * as signalR from '@microsoft/signalr';

class SignalRService {
  constructor() {
    this.connection = null;
    this.orderCallbacks = [];
    this.adminCallbacks = [];
  }

  startConnection = async (token) => {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      return this.connection;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5157/hubs/order', {
        accessTokenFactory: () => token,
        skipNegotiation: false,
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.ServerSentEvents
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          if (retryContext.previousRetryCount < 5) {
            return 1000 * Math.pow(2, retryContext.previousRetryCount);
          }
          return 10000;
        }
      })
      .configureLogging(signalR.LogLevel.Information)
      .build();

    try {
      await this.connection.start();
      console.log('SignalR Connected');
      
      // Set up default listeners
      this.connection.on('OrderUpdated', (order) => {
        this.orderCallbacks.forEach(callback => callback(order));
      });

      this.connection.on('OrderCreated', (order) => {
        this.adminCallbacks.forEach(callback => callback(order));
      });

      return this.connection;
    } catch (err) {
      console.error('SignalR Connection Error:', err);
      throw err;
    }
  };

  stopConnection = async () => {
    if (this.connection) {
      try {
        await this.connection.stop();
        console.log('SignalR Disconnected');
      } catch (err) {
        console.error('SignalR Disconnect Error:', err);
      }
    }
  };

  joinOrderGroup = async (orderId) => {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      try {
        await this.connection.invoke('JoinOrderGroup', orderId.toString());
        console.log(`Joined order group: ${orderId}`);
      } catch (err) {
        console.error('Error joining order group:', err);
      }
    }
  };

  leaveOrderGroup = async (orderId) => {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      try {
        await this.connection.invoke('LeaveOrderGroup', orderId.toString());
        console.log(`Left order group: ${orderId}`);
      } catch (err) {
        console.error('Error leaving order group:', err);
      }
    }
  };

  joinAdminGroup = async () => {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      try {
        await this.connection.invoke('JoinAdminGroup');
        console.log('Joined admin group');
      } catch (err) {
        console.error('Error joining admin group:', err);
      }
    }
  };

  leaveAdminGroup = async () => {
    if (this.connection && this.connection.state === signalR.HubConnectionState.Connected) {
      try {
        await this.connection.invoke('LeaveAdminGroup');
        console.log('Left admin group');
      } catch (err) {
        console.error('Error leaving admin group:', err);
      }
    }
  };

  onOrderUpdate = (callback) => {
    this.orderCallbacks.push(callback);
  };

  onOrderCreated = (callback) => {
    this.adminCallbacks.push(callback);
  };

  removeOrderCallback = (callback) => {
    this.orderCallbacks = this.orderCallbacks.filter(cb => cb !== callback);
  };

  removeAdminCallback = (callback) => {
    this.adminCallbacks = this.adminCallbacks.filter(cb => cb !== callback);
  };

  getConnectionState = () => {
    return this.connection ? this.connection.state : signalR.HubConnectionState.Disconnected;
  };
}

export default new SignalRService();
