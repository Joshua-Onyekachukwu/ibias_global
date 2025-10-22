import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  PieChart as PieChartIcon, 
  LineChart as LineChartIcon,
  BarChart as BarChartIcon,
  Grid3X3,
  RefreshCw, 
  Download, 
  Settings, 
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Filter,
  Search,
  Layers,
  Palette,
  Sliders,
  Info,
  HelpCircle,
  ArrowRight,
  Check
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  Treemap,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import PropTypes from 'prop-types';
import * as d3Scale from 'd3-scale';
import * as d3ScaleChromatic from 'd3-scale-chromatic';

const EnhancedDataVisualization = ({ className = '', dashboardData, liveData }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [selectedChart, setSelectedChart] = useState('heatmap');
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [selectedDimension, setSelectedDimension] = useState('time');
  const [colorScheme, setColorScheme] = useState('blue');
  const [showLegend, setShowLegend] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [visualizationData, setVisualizationData] = useState([]);
  const heatmapRef = useRef(null);
  const heatmapInstance = useRef(null);

  // Chart options
  const chartTypes = [
    { id: 'heatmap', name: 'Heatmap', icon: Grid3X3 },
    { id: 'scatter', name: 'Scatter Plot', icon: Layers },
    { id: 'treemap', name: 'Treemap', icon: Grid3X3 },
    { id: 'radar', name: 'Radar Chart', icon: PieChartIcon }
  ];

  // Metrics options
  const metrics = [
    { id: 'revenue', name: 'Revenue' },
    { id: 'customers', name: 'Customers' },
    { id: 'conversionRate', name: 'Conversion Rate' },
    { id: 'churnRate', name: 'Churn Rate' }
  ];

  // Dimension options
  const dimensions = [
    { id: 'time', name: 'Time' },
    { id: 'geography', name: 'Geography' },
    { id: 'channel', name: 'Channel' },
    { id: 'device', name: 'Device' }
  ];

  // Color scheme options
  const colorSchemes = [
    { id: 'blue', name: 'Blue', scale: d3ScaleChromatic.interpolateBlues },
    { id: 'green', name: 'Green', scale: d3ScaleChromatic.interpolateGreens },
    { id: 'purple', name: 'Purple', scale: d3ScaleChromatic.interpolatePurples },
    { id: 'orange', name: 'Orange', scale: d3ScaleChromatic.interpolateOranges },
    { id: 'red', name: 'Red', scale: d3ScaleChromatic.interpolateReds },
    { id: 'spectral', name: 'Spectral', scale: d3ScaleChromatic.interpolateSpectral }
  ];

  // Generate data when component mounts or when parameters change
  useEffect(() => {
    generateData();
  }, [selectedChart, selectedMetric, selectedDimension, colorScheme]);

  // Initialize heatmap.js when component mounts
  useEffect(() => {
    if (selectedChart === 'heatmap' && heatmapRef.current && !heatmapInstance.current) {
      import('heatmap.js').then(({ default: h337 }) => {
        if (heatmapRef.current) {
          heatmapInstance.current = h337.create({
            container: heatmapRef.current,
            radius: 20,
            maxOpacity: 0.8,
            minOpacity: 0.3,
            blur: 0.75,
            gradient: {
              '.2': 'blue',
              '.5': 'green',
              '.8': 'yellow',
              '.95': 'red'
            }
          });
        }
      });
    }
  }, [selectedChart]);

  // Update heatmap when data changes
  useEffect(() => {
    if (selectedChart === 'heatmap' && heatmapInstance.current && visualizationData.length > 0) {
      // Convert data to heatmap format
      const heatmapData = {
        max: Math.max(...visualizationData.map(item => item.value)),
        data: visualizationData.map(item => ({
          x: item.x,
          y: item.y,
          value: item.value
        }))
      };
      
      heatmapInstance.current.setData(heatmapData);
    }
  }, [selectedChart, visualizationData]);

  // Generate visualization data based on selected parameters
  const generateData = async () => {
    setIsLoading(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate data based on selected chart type
      let data;
      switch (selectedChart) {
        case 'heatmap':
          data = generateHeatmapData();
          break;
        case 'scatter':
          data = generateScatterData();
          break;
        case 'treemap':
          data = generateTreemapData();
          break;
        case 'radar':
          data = generateRadarData();
          break;
        default:
          data = [];
      }
      
      setVisualizationData(data);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error generating visualization data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate heatmap data
  const generateHeatmapData = () => {
    const data = [];
    const width = 500;
    const height = 300;
    
    // Generate data points based on selected dimension
    if (selectedDimension === 'time') {
      // Time-based heatmap (day of week vs hour of day)
      for (let day = 0; day < 7; day++) {
        for (let hour = 0; hour < 24; hour++) {
          // Base value with some patterns
          let value = 50 + Math.random() * 50;
          
          // Add patterns based on time
          if (hour >= 9 && hour <= 17) value += 30; // Business hours
          if (day >= 1 && day <= 5) value += 20; // Weekdays
          if ((day === 0 || day === 6) && (hour >= 10 && hour <= 18)) value += 40; // Weekend daytime
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') value *= 1.2;
          if (selectedMetric === 'conversionRate') value *= 0.8;
          if (selectedMetric === 'churnRate') value = Math.max(0, 100 - value * 0.5);
          
          data.push({
            x: Math.round((hour / 24) * width),
            y: Math.round((day / 7) * height),
            value: Math.round(value),
            hour,
            day,
            dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day],
            formattedHour: `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'am' : 'pm'}`
          });
        }
      }
    } else if (selectedDimension === 'geography') {
      // Geography-based heatmap (simplified as a grid)
      const regions = ['North', 'South', 'East', 'West', 'Central'];
      const countries = ['USA', 'Canada', 'UK', 'Germany', 'France', 'Australia', 'Japan', 'Brazil'];
      
      for (let i = 0; i < regions.length; i++) {
        for (let j = 0; j < countries.length; j++) {
          // Base value with regional patterns
          let value = 50 + Math.random() * 50;
          
          // Add patterns based on region and country
          if (regions[i] === 'North' && countries[j] === 'Canada') value += 40;
          if (regions[i] === 'West' && countries[j] === 'USA') value += 60;
          if (regions[i] === 'Central' && countries[j] === 'Germany') value += 30;
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') value *= 1.5;
          if (selectedMetric === 'conversionRate') value *= 0.7;
          if (selectedMetric === 'churnRate') value = Math.max(0, 100 - value * 0.6);
          
          data.push({
            x: Math.round((j / countries.length) * width),
            y: Math.round((i / regions.length) * height),
            value: Math.round(value),
            region: regions[i],
            country: countries[j]
          });
        }
      }
    } else if (selectedDimension === 'channel') {
      // Channel-based heatmap (channel vs. campaign)
      const channels = ['Organic', 'Paid Search', 'Social', 'Email', 'Direct', 'Referral'];
      const campaigns = ['Brand', 'Product', 'Seasonal', 'Promotion', 'Retargeting'];
      
      for (let i = 0; i < channels.length; i++) {
        for (let j = 0; j < campaigns.length; j++) {
          // Base value with channel patterns
          let value = 50 + Math.random() * 50;
          
          // Add patterns based on channel and campaign
          if (channels[i] === 'Paid Search' && campaigns[j] === 'Product') value += 50;
          if (channels[i] === 'Email' && campaigns[j] === 'Promotion') value += 40;
          if (channels[i] === 'Social' && campaigns[j] === 'Seasonal') value += 30;
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') value *= 1.3;
          if (selectedMetric === 'conversionRate') value *= 0.9;
          if (selectedMetric === 'churnRate') value = Math.max(0, 100 - value * 0.7);
          
          data.push({
            x: Math.round((j / campaigns.length) * width),
            y: Math.round((i / channels.length) * height),
            value: Math.round(value),
            channel: channels[i],
            campaign: campaigns[j]
          });
        }
      }
    } else if (selectedDimension === 'device') {
      // Device-based heatmap (device vs. browser)
      const devices = ['Desktop', 'Mobile', 'Tablet'];
      const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge', 'Opera'];
      
      for (let i = 0; i < devices.length; i++) {
        for (let j = 0; j < browsers.length; j++) {
          // Base value with device patterns
          let value = 50 + Math.random() * 50;
          
          // Add patterns based on device and browser
          if (devices[i] === 'Desktop' && browsers[j] === 'Chrome') value += 40;
          if (devices[i] === 'Mobile' && browsers[j] === 'Safari') value += 50;
          if (devices[i] === 'Tablet' && browsers[j] === 'Chrome') value += 30;
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') value *= 1.4;
          if (selectedMetric === 'conversionRate') value *= 0.8;
          if (selectedMetric === 'churnRate') value = Math.max(0, 100 - value * 0.5);
          
          data.push({
            x: Math.round((j / browsers.length) * width),
            y: Math.round((i / devices.length) * height),
            value: Math.round(value),
            device: devices[i],
            browser: browsers[j]
          });
        }
      }
    }
    
    return data;
  };

  // Generate scatter plot data
  const generateScatterData = () => {
    const data = [];
    
    // Generate data based on selected dimension
    if (selectedDimension === 'time') {
      // Time-based scatter plot (hour vs. value)
      for (let day = 0; day < 30; day++) {
        for (let hour = 0; hour < 24; hour += 2) { // Every 2 hours to reduce density
          // Base value with some patterns
          let value = 50 + Math.random() * 50;
          let secondaryValue = 30 + Math.random() * 40;
          
          // Add patterns based on time
          if (hour >= 9 && hour <= 17) value += 30; // Business hours
          if (day % 7 >= 1 && day % 7 <= 5) value += 20; // Weekdays
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          secondaryValue += Math.random() * 20 - 10;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') {
            value *= 100;
            secondaryValue *= 2;
          }
          if (selectedMetric === 'conversionRate') {
            value /= 10;
            secondaryValue /= 20;
          }
          if (selectedMetric === 'churnRate') {
            value = Math.max(0, 10 - value / 20);
            secondaryValue = Math.max(0, 5 - secondaryValue / 20);
          }
          
          data.push({
            x: hour,
            y: value,
            z: secondaryValue,
            day,
            hour,
            dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day % 7],
            formattedHour: `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'am' : 'pm'}`
          });
        }
      }
    } else if (selectedDimension === 'geography') {
      // Geography-based scatter plot
      const regions = ['North America', 'Europe', 'Asia', 'South America', 'Africa', 'Oceania'];
      
      regions.forEach((region, regionIndex) => {
        // Number of data points per region
        const pointCount = 10 + Math.floor(Math.random() * 15);
        
        for (let i = 0; i < pointCount; i++) {
          // Base value with regional patterns
          let value = 50 + Math.random() * 50;
          let secondaryValue = 30 + Math.random() * 40;
          
          // Add patterns based on region
          if (region === 'North America') value += 30;
          if (region === 'Europe') value += 20;
          if (region === 'Asia') value += 25;
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          secondaryValue += Math.random() * 20 - 10;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') {
            value *= 100;
            secondaryValue *= 2;
          }
          if (selectedMetric === 'conversionRate') {
            value /= 10;
            secondaryValue /= 20;
          }
          if (selectedMetric === 'churnRate') {
            value = Math.max(0, 10 - value / 20);
            secondaryValue = Math.max(0, 5 - secondaryValue / 20);
          }
          
          data.push({
            x: regionIndex * 20 + Math.random() * 15,
            y: value,
            z: secondaryValue,
            region
          });
        }
      });
    } else if (selectedDimension === 'channel') {
      // Channel-based scatter plot
      const channels = ['Organic', 'Paid Search', 'Social', 'Email', 'Direct', 'Referral'];
      
      channels.forEach((channel, channelIndex) => {
        // Number of data points per channel
        const pointCount = 8 + Math.floor(Math.random() * 12);
        
        for (let i = 0; i < pointCount; i++) {
          // Base value with channel patterns
          let value = 50 + Math.random() * 50;
          let secondaryValue = 30 + Math.random() * 40;
          
          // Add patterns based on channel
          if (channel === 'Paid Search') value += 40;
          if (channel === 'Email') value += 30;
          if (channel === 'Social') value += 20;
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          secondaryValue += Math.random() * 20 - 10;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') {
            value *= 100;
            secondaryValue *= 2;
          }
          if (selectedMetric === 'conversionRate') {
            value /= 10;
            secondaryValue /= 20;
          }
          if (selectedMetric === 'churnRate') {
            value = Math.max(0, 10 - value / 20);
            secondaryValue = Math.max(0, 5 - secondaryValue / 20);
          }
          
          data.push({
            x: channelIndex * 20 + Math.random() * 15,
            y: value,
            z: secondaryValue,
            channel
          });
        }
      });
    } else if (selectedDimension === 'device') {
      // Device-based scatter plot
      const devices = ['Desktop', 'Mobile', 'Tablet'];
      
      devices.forEach((device, deviceIndex) => {
        // Number of data points per device
        const pointCount = 15 + Math.floor(Math.random() * 10);
        
        for (let i = 0; i < pointCount; i++) {
          // Base value with device patterns
          let value = 50 + Math.random() * 50;
          let secondaryValue = 30 + Math.random() * 40;
          
          // Add patterns based on device
          if (device === 'Desktop') value += 30;
          if (device === 'Mobile') value += 20;
          if (device === 'Tablet') value += 10;
          
          // Add some randomness
          value += Math.random() * 30 - 15;
          secondaryValue += Math.random() * 20 - 10;
          
          // Scale based on selected metric
          if (selectedMetric === 'revenue') {
            value *= 100;
            secondaryValue *= 2;
          }
          if (selectedMetric === 'conversionRate') {
            value /= 10;
            secondaryValue /= 20;
          }
          if (selectedMetric === 'churnRate') {
            value = Math.max(0, 10 - value / 20);
            secondaryValue = Math.max(0, 5 - secondaryValue / 20);
          }
          
          data.push({
            x: deviceIndex * 40 + Math.random() * 30,
            y: value,
            z: secondaryValue,
            device
          });
        }
      });
    }
    
    return data;
  };

  // Generate treemap data
  const generateTreemapData = () => {
    let data = [];
    
    // Generate data based on selected dimension
    if (selectedDimension === 'geography') {
      // Geography-based treemap
      data = [
        {
          name: 'North America',
          children: [
            { name: 'USA', size: 1200 + Math.random() * 800 },
            { name: 'Canada', size: 600 + Math.random() * 400 },
            { name: 'Mexico', size: 400 + Math.random() * 300 }
          ]
        },
        {
          name: 'Europe',
          children: [
            { name: 'UK', size: 800 + Math.random() * 500 },
            { name: 'Germany', size: 700 + Math.random() * 400 },
            { name: 'France', size: 600 + Math.random() * 300 },
            { name: 'Italy', size: 500 + Math.random() * 300 },
            { name: 'Spain', size: 400 + Math.random() * 200 }
          ]
        },
        {
          name: 'Asia',
          children: [
            { name: 'China', size: 1000 + Math.random() * 600 },
            { name: 'Japan', size: 800 + Math.random() * 500 },
            { name: 'India', size: 700 + Math.random() * 400 },
            { name: 'South Korea', size: 500 + Math.random() * 300 }
          ]
        },
        {
          name: 'Oceania',
          children: [
            { name: 'Australia', size: 600 + Math.random() * 300 },
            { name: 'New Zealand', size: 300 + Math.random() * 200 }
          ]
        }
      ];
    } else if (selectedDimension === 'channel') {
      // Channel-based treemap
      data = [
        {
          name: 'Organic',
          children: [
            { name: 'Search', size: 1000 + Math.random() * 500 },
            { name: 'Direct', size: 800 + Math.random() * 400 }
          ]
        },
        {
          name: 'Paid',
          children: [
            { name: 'Search Ads', size: 900 + Math.random() * 600 },
            { name: 'Display Ads', size: 700 + Math.random() * 400 },
            { name: 'Social Ads', size: 800 + Math.random() * 500 }
          ]
        },
        {
          name: 'Social',
          children: [
            { name: 'Facebook', size: 600 + Math.random() * 400 },
            { name: 'Instagram', size: 500 + Math.random() * 300 },
            { name: 'Twitter', size: 300 + Math.random() * 200 },
            { name: 'LinkedIn', size: 400 + Math.random() * 200 }
          ]
        },
        {
          name: 'Email',
          children: [
            { name: 'Newsletters', size: 500 + Math.random() * 300 },
            { name: 'Promotions', size: 600 + Math.random() * 400 },
            { name: 'Transactional', size: 400 + Math.random() * 200 }
          ]
        },
        {
          name: 'Referral',
          children: [
            { name: 'Partners', size: 400 + Math.random() * 300 },
            { name: 'Affiliates', size: 500 + Math.random() * 300 }
          ]
        }
      ];
    } else if (selectedDimension === 'device') {
      // Device-based treemap
      data = [
        {
          name: 'Desktop',
          children: [
            { name: 'Windows', size: 1000 + Math.random() * 500 },
            { name: 'Mac', size: 800 + Math.random() * 400 },
            { name: 'Linux', size: 200 + Math.random() * 100 }
          ]
        },
        {
          name: 'Mobile',
          children: [
            { name: 'iOS', size: 900 + Math.random() * 500 },
            { name: 'Android', size: 1100 + Math.random() * 600 }
          ]
        },
        {
          name: 'Tablet',
          children: [
            { name: 'iPad', size: 600 + Math.random() * 300 },
            { name: 'Android Tablet', size: 400 + Math.random() * 200 }
          ]
        }
      ];
    } else {
      // Time-based treemap (by month and day type)
      data = [
        {
          name: 'Q1',
          children: [
            { name: 'January', size: 800 + Math.random() * 400 },
            { name: 'February', size: 700 + Math.random() * 350 },
            { name: 'March', size: 900 + Math.random() * 450 }
          ]
        },
        {
          name: 'Q2',
          children: [
            { name: 'April', size: 950 + Math.random() * 475 },
            { name: 'May', size: 1000 + Math.random() * 500 },
            { name: 'June', size: 1100 + Math.random() * 550 }
          ]
        },
        {
          name: 'Q3',
          children: [
            { name: 'July', size: 1050 + Math.random() * 525 },
            { name: 'August', size: 950 + Math.random() * 475 },
            { name: 'September', size: 1000 + Math.random() * 500 }
          ]
        },
        {
          name: 'Q4',
          children: [
            { name: 'October', size: 1100 + Math.random() * 550 },
            { name: 'November', size: 1200 + Math.random() * 600 },
            { name: 'December', size: 1500 + Math.random() * 750 }
          ]
        }
      ];
    }
    
    // Adjust data based on selected metric
    if (selectedMetric === 'revenue') {
      // Increase all values for revenue
      data = data.map(category => ({
        ...category,
        children: category.children.map(item => ({
          ...item,
          size: item.size * 1.5
        }))
      }));
    } else if (selectedMetric === 'conversionRate') {
      // Decrease all values for conversion rate
      data = data.map(category => ({
        ...category,
        children: category.children.map(item => ({
          ...item,
          size: item.size * 0.2
        }))
      }));
    } else if (selectedMetric === 'churnRate') {
      // Inverse relationship for churn rate
      data = data.map(category => ({
        ...category,
        children: category.children.map(item => ({
          ...item,
          size: 2000 - item.size * 0.5
        }))
      }));
    }
    
    // Flatten data for Recharts Treemap
    const flattenedData = [];
    data.forEach(category => {
      flattenedData.push({
        name: category.name,
        size: category.children.reduce((sum, child) => sum + child.size, 0),
        children: category.children
      });
    });
    
    return flattenedData;
  };

  // Generate radar chart data
  const generateRadarData = () => {
    let data = [];
    
    // Generate data based on selected dimension
    if (selectedDimension === 'geography') {
      // Geography-based radar chart
      data.push(
        { subject: 'North America', A: 120 + Math.random() * 30, B: 110 + Math.random() * 20, fullMark: 150 },
        { subject: 'Europe', A: 98 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 },
        { subject: 'Asia', A: 86 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 },
        { subject: 'South America', A: 99 + Math.random() * 30, B: 100 + Math.random() * 20, fullMark: 150 },
        { subject: 'Africa', A: 85 + Math.random() * 30, B: 90 + Math.random() * 20, fullMark: 150 },
        { subject: 'Oceania', A: 65 + Math.random() * 30, B: 85 + Math.random() * 20, fullMark: 150 }
      );
    } else if (selectedDimension === 'channel') {
      // Channel-based radar chart
      data.push(
        { subject: 'Organic Search', A: 120 + Math.random() * 30, B: 110 + Math.random() * 20, fullMark: 150 },
        { subject: 'Paid Search', A: 98 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 },
        { subject: 'Social Media', A: 86 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 },
        { subject: 'Email', A: 99 + Math.random() * 30, B: 100 + Math.random() * 20, fullMark: 150 },
        { subject: 'Direct', A: 85 + Math.random() * 30, B: 90 + Math.random() * 20, fullMark: 150 },
        { subject: 'Referral', A: 65 + Math.random() * 30, B: 85 + Math.random() * 20, fullMark: 150 }
      );
    } else if (selectedDimension === 'device') {
      // Device-based radar chart
      data.push(
        { subject: 'Desktop', A: 120 + Math.random() * 30, B: 110 + Math.random() * 20, fullMark: 150 },
        { subject: 'Mobile', A: 98 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 },
        { subject: 'Tablet', A: 86 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 }
      );
    } else {
      // Time-based radar chart (by day of week)
      data.push(
        { subject: 'Monday', A: 120 + Math.random() * 30, B: 110 + Math.random() * 20, fullMark: 150 },
        { subject: 'Tuesday', A: 98 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 },
        { subject: 'Wednesday', A: 86 + Math.random() * 30, B: 130 + Math.random() * 20, fullMark: 150 },
        { subject: 'Thursday', A: 99 + Math.random() * 30, B: 100 + Math.random() * 20, fullMark: 150 },
        { subject: 'Friday', A: 85 + Math.random() * 30, B: 90 + Math.random() * 20, fullMark: 150 },
        { subject: 'Saturday', A: 65 + Math.random() * 30, B: 85 + Math.random() * 20, fullMark: 150 },
        { subject: 'Sunday', A: 75 + Math.random() * 30, B: 95 + Math.random() * 20, fullMark: 150 }
      );
    }
    
    // Adjust data based on selected metric
    if (selectedMetric === 'revenue') {
      // Increase all values for revenue
      data = data.map(item => ({
        ...item,
        A: item.A * 1.5,
        B: item.B * 1.5,
        fullMark: 225
      }));
    } else if (selectedMetric === 'conversionRate') {
      // Decrease all values for conversion rate
      data = data.map(item => ({
        ...item,
        A: item.A * 0.2,
        B: item.B * 0.2,
        fullMark: 30
      }));
    } else if (selectedMetric === 'churnRate') {
      // Inverse relationship for churn rate
      data = data.map(item => ({
        ...item,
        A: 150 - item.A * 0.5,
        B: 150 - item.B * 0.5,
        fullMark: 150
      }));
    }
    
    return data;
  };

  // Format value based on metric
  const formatValue = (value, metric) => {
    if (metric === 'revenue') return `$${value.toLocaleString()}`;
    if (metric === 'conversionRate' || metric === 'churnRate') return `${value}%`;
    return value.toLocaleString();
  };

  // Get color for selected metric
  const getMetricColor = () => {
    const colorSchemeObj = colorSchemes.find(scheme => scheme.id === colorScheme);
    return colorSchemeObj ? colorSchemeObj.scale(0.7) : '#3B82F6';
  };

  // Get color scale for treemap
  const getColorScale = () => {
    const colorSchemeObj = colorSchemes.find(scheme => scheme.id === colorScheme);
    if (!colorSchemeObj) return d3ScaleChromatic.interpolateBlues;
    
    return colorSchemeObj.scale;
  };

  // Handle refresh button click
  const handleRefresh = () => {
    generateData();
  };

  // Render loading state
  if (isLoading) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-2 rounded-lg mr-3">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Enhanced Visualization
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Advanced data exploration
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center">
            <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Generating visualization...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-500 p-2 rounded-lg mr-3">
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Enhanced Visualization
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Advanced data exploration
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title="Refresh visualization"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={() => setShowLegend(!showLegend)}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title={showLegend ? "Hide legend" : "Show legend"}
          >
            {showLegend ? <EyeOff /> : <Eye />}
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            title={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>
      
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Chart type selector */}
        <div className="flex flex-wrap items-center gap-2">
          {chartTypes.map(chart => (
            <button
              key={chart.id}
              onClick={() => setSelectedChart(chart.id)}
              className={`flex items-center px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedChart === chart.id
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <chart.icon className="h-4 w-4 mr-1" />
              {chart.name}
            </button>
          ))}
        </div>
        
        {/* Dimension selector */}
        <select
          value={selectedDimension}
          onChange={(e) => setSelectedDimension(e.target.value)}
          className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {dimensions.map(dimension => (
            <option key={dimension.id} value={dimension.id}>
              By {dimension.name}
            </option>
          ))}
        </select>
        
        {/* Metric selector */}
        <select
          value={selectedMetric}
          onChange={(e) => setSelectedMetric(e.target.value)}
          className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {metrics.map(metric => (
            <option key={metric.id} value={metric.id}>
              {metric.name}
            </option>
          ))}
        </select>
        
        {/* Color scheme selector */}
        <div className="ml-auto flex items-center">
          <Palette className="h-4 w-4 mr-2 text-gray-400" />
          <select
            value={colorScheme}
            onChange={(e) => setColorScheme(e.target.value)}
            className="text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {colorSchemes.map(scheme => (
              <option key={scheme.id} value={scheme.id}>
                {scheme.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      {/* Visualization container */}
      <div className={expanded ? 'h-96' : 'h-72'}>
        {selectedChart === 'heatmap' && (
          <div 
            ref={heatmapRef} 
            className="w-full h-full relative bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden"
          >
            {/* Heatmap will be rendered here by heatmap.js */}
            {/* Add legend */}
            {showLegend && (
              <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-gray-800/90 p-2 rounded-lg shadow-md">
                <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {metrics.find(m => m.id === selectedMetric)?.name} Intensity
                </div>
                <div className="flex items-center">
                  <div className="w-24 h-3 bg-gradient-to-r from-blue-500 via-green-500 to-red-500 rounded"></div>
                  <div className="flex justify-between w-24 mt-1">
                    <span className="text-xs text-gray-600 dark:text-gray-400">Low</span>
                    <span className="text-xs text-gray-600 dark:text-gray-400">High</span>
                  </div>
                </div>
              </div>
            )}
            
            {/* Add dimension labels based on selected dimension */}
            {selectedDimension === 'time' && (
              <>
                <div className="absolute left-4 top-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Day of Week
                </div>
                <div className="absolute left-4 bottom-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Hour of Day
                </div>
              </>
            )}
            {selectedDimension === 'geography' && (
              <>
                <div className="absolute left-4 top-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Region
                </div>
                <div className="absolute left-4 bottom-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Country
                </div>
              </>
            )}
            {selectedDimension === 'channel' && (
              <>
                <div className="absolute left-4 top-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Channel
                </div>
                <div className="absolute left-4 bottom-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Campaign
                </div>
              </>
            )}
            {selectedDimension === 'device' && (
              <>
                <div className="absolute left-4 top-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Device
                </div>
                <div className="absolute left-4 bottom-4 text-xs font-medium text-gray-700 dark:text-gray-300">
                  Browser
                </div>
              </>
            )}
          </div>
        )}
        
        {selectedChart === 'scatter' && (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis 
                type="number" 
                dataKey="x" 
                name={selectedDimension === 'time' ? 'Hour' : 'Value'} 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => {
                  if (selectedDimension === 'time') {
                    return `${value % 12 === 0 ? 12 : value % 12}${value < 12 ? 'am' : 'pm'}`;
                  }
                  return value;
                }}
              />
              <YAxis 
                type="number" 
                dataKey="y" 
                name={metrics.find(m => m.id === selectedMetric)?.name} 
                stroke="#6B7280"
                fontSize={12}
                tickFormatter={(value) => {
                  if (selectedMetric === 'revenue') return `$${value / 1000}k`;
                  if (selectedMetric === 'conversionRate' || selectedMetric === 'churnRate') return `${value}%`;
                  return value;
                }}
              />
              <ZAxis 
                type="number" 
                dataKey="z" 
                range={[50, 400]} 
                name="Size" 
              />
              <Tooltip 
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value, name) => {
                  if (name === metrics.find(m => m.id === selectedMetric)?.name) {
                    return [formatValue(value, selectedMetric), name];
                  }
                  return [value, name];
                }}
              />
              <Scatter 
                name={metrics.find(m => m.id === selectedMetric)?.name} 
                data={visualizationData} 
                fill={getMetricColor()}
              />
              
              {/* Add legend if enabled */}
              {showLegend && (
                <Legend 
                  verticalAlign="top" 
                  height={36}
                  formatter={(value) => <span className="text-sm text-gray-700 dark:text-gray-300">{value}</span>}
                />
              )}
            </ScatterChart>
          </ResponsiveContainer>
        )}
        
        {selectedChart === 'treemap' && (
          <ResponsiveContainer width="100%" height="100%">
            <Treemap
              data={visualizationData}
              dataKey="size"
              aspectRatio={4/3}
              stroke="#fff"
              fill="#8884d8"
              content={<CustomizedTreemapContent colorScale={getColorScale()} />}
            >
              {/* Add tooltip */}
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value, name) => [
                  formatValue(value, selectedMetric),
                  name
                ]}
              />
            </Treemap>
          </ResponsiveContainer>
        )}
        
        {selectedChart === 'radar' && (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart outerRadius={90} data={visualizationData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis />
              <Radar 
                name="Current Period" 
                dataKey="A" 
                stroke={getMetricColor()} 
                fill={getMetricColor()} 
                fillOpacity={0.6} 
              />
              <Radar 
                name="Previous Period" 
                dataKey="B" 
                stroke="#82ca9d" 
                fill="#82ca9d" 
                fillOpacity={0.6} 
              />
              
              {/* Add tooltip */}
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value, name) => [
                  formatValue(value, selectedMetric),
                  name
                ]}
              />
              
              {/* Add legend if enabled */}
              {showLegend && (
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value) => <span className="text-sm text-gray-700 dark:text-gray-300">{value}</span>}
                />
              )}
            </RadarChart>
          </ResponsiveContainer>
        )}
      </div>
      
      {/* Visualization insights */}
      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center mb-3">
          <Info className="h-5 w-5 text-blue-500 mr-2" />
          <h4 className="font-medium text-gray-900 dark:text-white">
            Visualization Insights
          </h4>
        </div>
        
        <div className="space-y-3">
          {/* Generate insights based on selected chart and dimension */}
          {(() => {
            const insights = [];
            
            if (selectedChart === 'heatmap') {
              if (selectedDimension === 'time') {
                insights.push(
                  <div key="time-heatmap-1" className="text-sm text-gray-700 dark:text-gray-300">
                    • Highest {selectedMetric === 'revenue' ? 'revenue' : selectedMetric === 'customers' ? 'customer activity' : selectedMetric === 'conversionRate' ? 'conversion rates' : 'churn rates'} occur during business hours (9am-5pm) on weekdays.
                  </div>
                );
                insights.push(
                  <div key="time-heatmap-2" className="text-sm text-gray-700 dark:text-gray-300">
                    • Weekend activity shows different patterns with peaks around midday.
                  </div>
                );
              } else if (selectedDimension === 'geography') {
                insights.push(
                  <div key="geo-heatmap-1" className="text-sm text-gray-700 dark:text-gray-300">
                    • North American regions show the strongest performance for {metrics.find(m => m.id === selectedMetric)?.name.toLowerCase()}.
                  </div>
                );
                insights.push(
                  <div key="geo-heatmap-2" className="text-sm text-gray-700 dark:text-gray-300">
                    • European markets display consistent patterns across countries.
                  </div>
                );
              } else if (selectedDimension === 'channel') {
                insights.push(
                  <div key="channel-heatmap-1" className="text-sm text-gray-700 dark:text-gray-300">
                    • Paid Search performs best for product-focused campaigns.
                  </div>
                );
                insights.push(
                  <div key="channel-heatmap-2" className="text-sm text-gray-700 dark:text-gray-300">
                    • Email marketing shows strong results for promotional campaigns.
                  </div>
                );
              } else if (selectedDimension === 'device') {
                insights.push(
                  <div key="device-heatmap-1" className="text-sm text-gray-700 dark:text-gray-300">
                    • Desktop users on Chrome show the highest {selectedMetric === 'revenue' ? 'revenue' : selectedMetric === 'customers' ? 'customer counts' : selectedMetric === 'conversionRate' ? 'conversion rates' : 'churn rates'}.
                  </div>
                );
                insights.push(
                  <div key="device-heatmap-2" className="text-sm text-gray-700 dark:text-gray-300">
                    • Mobile Safari users demonstrate unique behavior patterns.
                  </div>
                );
              }
            } else if (selectedChart === 'scatter') {
              insights.push(
                <div key="scatter-1" className="text-sm text-gray-700 dark:text-gray-300">
                  • Clear clusters indicate distinct customer segments or behavior patterns.
                </div>
              );
              insights.push(
                <div key="scatter-2" className="text-sm text-gray-700 dark:text-gray-300">
                  • Outliers represent opportunities for targeted optimization.
                </div>
              );
            } else if (selectedChart === 'treemap') {
              insights.push(
                <div key="treemap-1" className="text-sm text-gray-700 dark:text-gray-300">
                  • Relative size of each segment shows contribution to overall {metrics.find(m => m.id === selectedMetric)?.name.toLowerCase()}.
                </div>
              );
              insights.push(
                <div key="treemap-2" className="text-sm text-gray-700 dark:text-gray-300">
                  • Hierarchical structure reveals relationships between categories and subcategories.
                </div>
              );
            } else if (selectedChart === 'radar') {
              insights.push(
                <div key="radar-1" className="text-sm text-gray-700 dark:text-gray-300">
                  • Current period (blue) shows improvements in most dimensions compared to previous period (green).
                </div>
              );
              insights.push(
                <div key="radar-2" className="text-sm text-gray-700 dark:text-gray-300">
                  • The shape reveals strengths and weaknesses across different dimensions.
                </div>
              );
            }
            
            return insights;
          })()}
        </div>
        
        {/* Visualization metadata */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Clock className="h-3.5 w-3.5 mr-1" />
            <span>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
          <button className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
            Export visualization
            <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Custom Treemap content component
const CustomizedTreemapContent = (props) => {
  const { root, depth, x, y, width, height, index, name, value, colorScale } = props;
  
  // Calculate color based on depth and index
  const color = depth < 2 
    ? colorScale(index / root.children.length * 0.8 + 0.2) 
    : colorScale(index / root.children.length * 0.5 + 0.5);
  
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        style={{
          fill: color,
          stroke: '#fff',
          strokeWidth: 2 / (depth + 1e-10),
          strokeOpacity: 1 / (depth + 1e-10),
        }}
      />
      {depth < 2 && width > 50 && height > 30 && (
        <text
          x={x + width / 2}
          y={y + height / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#fff"
          fontSize={12}
          fontWeight={depth === 0 ? 'bold' : 'normal'}
        >
          {name}
        </text>
      )}
    </g>
  );
};

CustomizedTreemapContent.propTypes = {
  root: PropTypes.object,
  depth: PropTypes.number,
  x: PropTypes.number,
  y: PropTypes.number,
  width: PropTypes.number,
  height: PropTypes.number,
  index: PropTypes.number,
  name: PropTypes.string,
  value: PropTypes.number,
  colorScale: PropTypes.func
};

// Custom Eye Off icon component
const EyeOff = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
    <line x1="2" y1="2" x2="22" y2="22"></line>
  </svg>
);

// Custom Eye icon component
const Eye = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
  >
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

// Custom Clock icon component
const Clock = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-3.5 w-3.5"
  >
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12,6 12,12 16,14"></polyline>
  </svg>
);

EnhancedDataVisualization.propTypes = {
  className: PropTypes.string,
  dashboardData: PropTypes.object,
  liveData: PropTypes.object
};

export default EnhancedDataVisualization;