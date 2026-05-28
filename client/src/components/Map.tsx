import React from 'react';
import { Box, Text } from '@chakra-ui/react';
import ReactMapGL, { Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

interface MapComponentProps {
  latitude: number;
  longitude: number;
  address: string;
}

const MapComponent: React.FC<MapComponentProps> = ({
  latitude,
  longitude,
  address,
}) => {
  const [viewState, setViewState] = React.useState({
    latitude,
    longitude,
    zoom: 14,
  });

  const mapboxToken = process.env.REACT_APP_MAPBOX_TOKEN;

  if (!mapboxToken) {
    return (
      <Box p={4} bg="gray.100" borderRadius="md">
        <Text>Map configuration error. Please check your environment variables.</Text>
      </Box>
    );
  }

  return (
    <Box>
      <Box height="200px" borderRadius="md" overflow="hidden" mb={2}>
        <ReactMapGL
          {...viewState}
          onMove={evt => setViewState(evt.viewState)}
          style={{ width: '100%', height: '100%' }}
          mapStyle="mapbox://styles/mapbox/streets-v11"
          mapboxAccessToken={mapboxToken}
        >
          <Marker
            latitude={latitude}
            longitude={longitude}
            color="red"
          />
        </ReactMapGL>
      </Box>
      <Text fontSize="sm" color="gray.600">
        {address}
      </Text>
    </Box>
  );
};

export default MapComponent; 